import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { insertGameSaveSchema, insertBuildingSchema, insertUpgradeSchema, insertAchievementSchema } from "@shared/schema";
import { z } from "zod";

// Rate limiting with sliding window (500 clicks per second per user)
interface UserClickData {
  clicks: { timestamp: number; count: number }[];
  lastCleanup: number;
}

const userClickTracker = new Map<string, UserClickData>();
const RATE_LIMIT_WINDOW_MS = 1000; // 1 second window
const MAX_CLICKS_PER_WINDOW = 500;
const CLEANUP_INTERVAL_MS = 60000; // Clean up old data every minute

// Clean up old click data to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [userId, data] of userClickTracker.entries()) {
    // Remove clicks older than the window
    data.clicks = data.clicks.filter(click => now - click.timestamp < RATE_LIMIT_WINDOW_MS);
    data.lastCleanup = now;
    
    // Remove users with no recent activity (older than 5 minutes)
    if (data.clicks.length === 0 && now - data.lastCleanup > 300000) {
      userClickTracker.delete(userId);
    }
  }
}, CLEANUP_INTERVAL_MS);

function checkRateLimit(userId: string, clickCount: number): { allowed: boolean; remainingClicks: number; resetTime: number } {
  const now = Date.now();
  
  if (!userClickTracker.has(userId)) {
    userClickTracker.set(userId, { clicks: [], lastCleanup: now });
  }
  
  const userData = userClickTracker.get(userId)!;
  
  // Remove clicks outside the current window
  userData.clicks = userData.clicks.filter(click => now - click.timestamp < RATE_LIMIT_WINDOW_MS);
  
  // Calculate current click count in the window
  const currentClicks = userData.clicks.reduce((sum, click) => sum + click.count, 0);
  
  // Check if adding new clicks would exceed the limit
  if (currentClicks + clickCount > MAX_CLICKS_PER_WINDOW) {
    const remainingClicks = Math.max(0, MAX_CLICKS_PER_WINDOW - currentClicks);
    const oldestClick = userData.clicks[0];
    const resetTime = oldestClick ? oldestClick.timestamp + RATE_LIMIT_WINDOW_MS : now + RATE_LIMIT_WINDOW_MS;
    
    return { allowed: false, remainingClicks, resetTime };
  }
  
  // Add the new clicks to the tracker
  userData.clicks.push({ timestamp: now, count: clickCount });
  
  return { 
    allowed: true, 
    remainingClicks: MAX_CLICKS_PER_WINDOW - (currentClicks + clickCount),
    resetTime: now + RATE_LIMIT_WINDOW_MS
  };
}

// Building configuration
const BUILDING_CONFIG = {
  // Early Game (Super Cheap - Progression Starters)
  candyJars: { baseCost: 15, baseProduction: 0.1, costMultiplier: 1.15 },
  candyBowls: { baseCost: 50, baseProduction: 0.2, costMultiplier: 1.15 },
  candyBoxes: { baseCost: 100, baseProduction: 0.3, costMultiplier: 1.15 },
  
  // Original Buildings (Early-Mid Game)
  candyMakers: { baseCost: 150, baseProduction: 0.5, costMultiplier: 1.15 },
  candyStands: { baseCost: 300, baseProduction: 1, costMultiplier: 1.15 },
  candyShops: { baseCost: 600, baseProduction: 2, costMultiplier: 1.15 },
  
  // Mid Game Buildings
  candyMachines: { baseCost: 1200, baseProduction: 4, costMultiplier: 1.15 },
  candyKitchens: { baseCost: 2500, baseProduction: 8, costMultiplier: 1.15 },
  candyWarehouses: { baseCost: 4500, baseProduction: 15, costMultiplier: 1.15 },
  
  // Original Late-Mid Game
  candyFactories: { baseCost: 8500, baseProduction: 20, costMultiplier: 1.15 },
  candyPlants: { baseCost: 15000, baseProduction: 35, costMultiplier: 1.15 },
  candyRefineries: { baseCost: 25000, baseProduction: 60, costMultiplier: 1.15 },
  
  // Original High-End
  candyLabs: { baseCost: 50000, baseProduction: 100, costMultiplier: 1.15 },
  
  // Ultra High-End (Late Game)
  candyResearch: { baseCost: 100000, baseProduction: 175, costMultiplier: 1.15 },
  candyUniversities: { baseCost: 200000, baseProduction: 300, costMultiplier: 1.15 },
  candyMegaCorps: { baseCost: 500000, baseProduction: 500, costMultiplier: 1.15 },
  
  // End Game (Ultra Expensive)
  candyEmpires: { baseCost: 1000000, baseProduction: 1000, costMultiplier: 1.15 },
  candyGalaxies: { baseCost: 5000000, baseProduction: 2500, costMultiplier: 1.15 },
  candyUniverses: { baseCost: 10000000, baseProduction: 10000, costMultiplier: 1.15 },
};

// Upgrade configuration
const UPGRADE_CONFIG = {
  sugarRushFingers: { cost: 500, effect: 'clickPower', multiplier: 2 },
  happyCandyMakers: { cost: 2500, effect: 'candyMakers', multiplier: 1.5 },
  turboMachines: { cost: 15000, effect: 'candyMachines', multiplier: 1.5 },
  efficientFactories: { cost: 100000, effect: 'candyFactories', multiplier: 1.5 },
};

// Achievement configuration
const ACHIEVEMENT_CONFIG = {
  sweetStart: { requirement: { type: 'totalCandies', value: 100 } },
  clickMaster: { requirement: { type: 'totalClicks', value: 1000 } },
  candyMaker: { requirement: { type: 'building', building: 'candyMakers', value: 10 } },
  industrialist: { requirement: { type: 'building', building: 'candyMachines', value: 5 } },
  tycoon: { requirement: { type: 'totalCandies', value: 1000000 } },
};

function calculateBuildingCost(baseCost: number, count: number, multiplier: number): number {
  return Math.floor(baseCost * Math.pow(multiplier, count));
}

function calculateCandiesPerSecond(buildings: any[], upgrades: any[]): number {
  let cps = 0;
  
  for (const building of buildings) {
    const config = BUILDING_CONFIG[building.type as keyof typeof BUILDING_CONFIG];
    if (config) {
      let production = config.baseProduction * building.count;
      
      // Apply upgrade multipliers
      const relevantUpgrade = upgrades.find(u => u.type === `efficient${building.type.charAt(0).toUpperCase() + building.type.slice(1)}` && u.purchased);
      if (relevantUpgrade) {
        const upgradeConfig = UPGRADE_CONFIG[relevantUpgrade.type as keyof typeof UPGRADE_CONFIG];
        if (upgradeConfig && upgradeConfig.effect === building.type) {
          production *= upgradeConfig.multiplier;
        }
      }
      
      cps += production;
    }
  }
  
  return Math.round(cps * 100) / 100;
}

function checkAchievements(gameSave: any, buildings: any[], totalClicks: number, totalCandies: number): string[] {
  const newAchievements: string[] = [];
  
  for (const [achievementType, config] of Object.entries(ACHIEVEMENT_CONFIG)) {
    const { requirement } = config;
    
    switch (requirement.type) {
      case 'totalCandies':
        if (totalCandies >= requirement.value) {
          newAchievements.push(achievementType);
        }
        break;
      case 'totalClicks':
        if (totalClicks >= requirement.value) {
          newAchievements.push(achievementType);
        }
        break;
      case 'building':
        const buildingRequirement = requirement as { type: string; building: string; value: number };
        const buildingCount = buildings.find(b => b.type === buildingRequirement.building)?.count || 0;
        if (buildingCount >= buildingRequirement.value) {
          newAchievements.push(achievementType);
        }
        break;
    }
  }
  
  return newAchievements;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password, ...safeUser } = user;
      res.json(safeUser);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Game save routes
  app.get('/api/game/save', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      let gameSave = await storage.getGameSave(userId);
      
      if (!gameSave) {
        // Create new game save
        gameSave = await storage.createGameSave({ userId });
      }
      
      const [buildings, upgrades, achievements] = await Promise.all([
        storage.getBuildings(gameSave.id),
        storage.getUpgrades(gameSave.id),
        storage.getAchievements(gameSave.id),
      ]);
      
      const candiesPerSecond = calculateCandiesPerSecond(buildings, upgrades);
      
      res.json({
        gameSave: { ...gameSave, candiesPerSecond },
        buildings,
        upgrades,
        achievements,
      });
    } catch (error) {
      console.error("Error fetching game save:", error);
      res.status(500).json({ message: "Failed to fetch game save" });
    }
  });

  app.post('/api/game/click', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { clicks } = req.body;
      
      if (typeof clicks !== 'number' || clicks <= 0) {
        return res.status(400).json({ message: "Invalid click count" });
      }
      
      // Basic validation: Maximum 500 clicks per batch to prevent abuse
      if (clicks > 500) {
        return res.status(400).json({ message: "Too many clicks in batch" });
      }
      
      // Sliding window rate limiting: Maximum 500 clicks per second per user
      const rateLimitResult = checkRateLimit(userId, clicks);
      if (!rateLimitResult.allowed) {
        return res.status(429).json({ 
          message: "Rate limit exceeded", 
          remainingClicks: rateLimitResult.remainingClicks,
          resetTime: rateLimitResult.resetTime,
          retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
        });
      }
      
      const gameSave = await storage.getGameSave(userId);
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      const [buildings, upgrades, achievements] = await Promise.all([
        storage.getBuildings(gameSave.id),
        storage.getUpgrades(gameSave.id),
        storage.getAchievements(gameSave.id),
      ]);
      
      // Calculate click power
      let clickPower = parseInt(gameSave.clickPower.toString());
      const fingerUpgrade = upgrades.find(u => u.type === 'sugarRushFingers' && u.purchased);
      if (fingerUpgrade) {
        clickPower *= UPGRADE_CONFIG.sugarRushFingers.multiplier;
      }
      
      const candiesGained = clicks * clickPower;
      const newTotalClicks = gameSave.totalClicks + clicks;
      const newCandies = parseInt(gameSave.candies.toString()) + candiesGained;
      const newTotalCandies = parseInt(gameSave.totalCandies.toString()) + candiesGained;
      
      // Check for achievements
      const existingAchievementTypes = achievements.map(a => a.type);
      const newAchievements = checkAchievements(gameSave, buildings, newTotalClicks, newTotalCandies)
        .filter(type => !existingAchievementTypes.includes(type));
      
      // Unlock new achievements
      for (const achievementType of newAchievements) {
        await storage.unlockAchievement({
          gameSaveId: gameSave.id,
          type: achievementType,
        });
      }
      
      const updatedGameSave = await storage.updateGameSave(userId, {
        candies: newCandies.toString(),
        totalCandies: newTotalCandies.toString(),
        totalClicks: newTotalClicks,
      });
      
      const candiesPerSecond = calculateCandiesPerSecond(buildings, upgrades);
      
      res.json({
        candiesGained,
        gameSave: { ...updatedGameSave, candiesPerSecond },
        newAchievements,
      });
    } catch (error) {
      console.error("Error processing click:", error);
      res.status(500).json({ message: "Failed to process click" });
    }
  });

  app.post('/api/game/building/purchase', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { buildingType } = req.body;
      
      if (!BUILDING_CONFIG[buildingType as keyof typeof BUILDING_CONFIG]) {
        return res.status(400).json({ message: "Invalid building type" });
      }
      
      const gameSave = await storage.getGameSave(userId);
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      const buildings = await storage.getBuildings(gameSave.id);
      const existingBuilding = buildings.find(b => b.type === buildingType);
      const currentCount = existingBuilding?.count || 0;
      
      const config = BUILDING_CONFIG[buildingType as keyof typeof BUILDING_CONFIG];
      const cost = calculateBuildingCost(config.baseCost, currentCount, config.costMultiplier);
      const currentCandies = parseInt(gameSave.candies.toString());
      
      if (currentCandies < cost) {
        return res.status(400).json({ message: "Not enough candies" });
      }
      
      // Purchase building
      await storage.upsertBuilding({
        gameSaveId: gameSave.id,
        type: buildingType,
        count: currentCount + 1,
        level: 1,
      });
      
      const updatedGameSave = await storage.updateGameSave(userId, {
        candies: (currentCandies - cost).toString(),
      });
      
      const updatedBuildings = await storage.getBuildings(gameSave.id);
      const upgrades = await storage.getUpgrades(gameSave.id);
      const candiesPerSecond = calculateCandiesPerSecond(updatedBuildings, upgrades);
      
      res.json({
        cost,
        gameSave: { ...updatedGameSave, candiesPerSecond },
        buildings: updatedBuildings,
      });
    } catch (error) {
      console.error("Error purchasing building:", error);
      res.status(500).json({ message: "Failed to purchase building" });
    }
  });

  app.post('/api/game/upgrade/purchase', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { upgradeType } = req.body;
      
      if (!UPGRADE_CONFIG[upgradeType as keyof typeof UPGRADE_CONFIG]) {
        return res.status(400).json({ message: "Invalid upgrade type" });
      }
      
      const gameSave = await storage.getGameSave(userId);
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      const upgrades = await storage.getUpgrades(gameSave.id);
      const existingUpgrade = upgrades.find(u => u.type === upgradeType);
      
      if (existingUpgrade?.purchased) {
        return res.status(400).json({ message: "Upgrade already purchased" });
      }
      
      const config = UPGRADE_CONFIG[upgradeType as keyof typeof UPGRADE_CONFIG];
      const currentCandies = parseInt(gameSave.candies.toString());
      
      if (currentCandies < config.cost) {
        return res.status(400).json({ message: "Not enough candies" });
      }
      
      // Purchase upgrade
      await storage.purchaseUpgrade({
        gameSaveId: gameSave.id,
        type: upgradeType,
      });
      
      const updatedGameSave = await storage.updateGameSave(userId, {
        candies: (currentCandies - config.cost).toString(),
      });
      
      const updatedUpgrades = await storage.getUpgrades(gameSave.id);
      const buildings = await storage.getBuildings(gameSave.id);
      const candiesPerSecond = calculateCandiesPerSecond(buildings, updatedUpgrades);
      
      res.json({
        cost: config.cost,
        gameSave: { ...updatedGameSave, candiesPerSecond },
        upgrades: updatedUpgrades,
      });
    } catch (error) {
      console.error("Error purchasing upgrade:", error);
      res.status(500).json({ message: "Failed to purchase upgrade" });
    }
  });

  app.post('/api/game/passive-income', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { secondsElapsed } = req.body;
      
      if (typeof secondsElapsed !== 'number' || secondsElapsed <= 0) {
        return res.status(400).json({ message: "Invalid seconds elapsed" });
      }
      
      const gameSave = await storage.getGameSave(userId);
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      const [buildings, upgrades] = await Promise.all([
        storage.getBuildings(gameSave.id),
        storage.getUpgrades(gameSave.id),
      ]);
      
      const candiesPerSecond = calculateCandiesPerSecond(buildings, upgrades);
      const passiveIncome = Math.floor(candiesPerSecond * secondsElapsed);
      
      if (passiveIncome > 0) {
        const currentCandies = parseInt(gameSave.candies.toString());
        const currentTotalCandies = parseInt(gameSave.totalCandies.toString());
        
        const updatedGameSave = await storage.updateGameSave(userId, {
          candies: (currentCandies + passiveIncome).toString(),
          totalCandies: (currentTotalCandies + passiveIncome).toString(),
          playtimeSeconds: gameSave.playtimeSeconds + secondsElapsed,
        });
        
        res.json({
          passiveIncome,
          gameSave: { ...updatedGameSave, candiesPerSecond },
        });
      } else {
        res.json({ passiveIncome: 0, gameSave: { ...gameSave, candiesPerSecond } });
      }
    } catch (error) {
      console.error("Error processing passive income:", error);
      res.status(500).json({ message: "Failed to process passive income" });
    }
  });

  app.post('/api/game/active-tick', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const { candiesAccrued } = req.body;
      
      if (typeof candiesAccrued !== 'number' || candiesAccrued < 0) {
        return res.status(400).json({ message: "Invalid candies accrued" });
      }
      
      const gameSave = await storage.getGameSave(userId);
      if (!gameSave) {
        return res.status(404).json({ message: "Game save not found" });
      }
      
      if (candiesAccrued > 0) {
        const currentCandies = parseInt(gameSave.candies.toString());
        const currentTotalCandies = parseInt(gameSave.totalCandies.toString());
        
        const updatedGameSave = await storage.updateGameSave(userId, {
          candies: (currentCandies + Math.floor(candiesAccrued)).toString(),
          totalCandies: (currentTotalCandies + Math.floor(candiesAccrued)).toString(),
        });
        
        const [buildings, upgrades] = await Promise.all([
          storage.getBuildings(gameSave.id),
          storage.getUpgrades(gameSave.id),
        ]);
        
        const candiesPerSecond = calculateCandiesPerSecond(buildings, upgrades);
        
        res.json({
          candiesAccrued: Math.floor(candiesAccrued),
          gameSave: { ...updatedGameSave, candiesPerSecond },
        });
      } else {
        const [buildings, upgrades] = await Promise.all([
          storage.getBuildings(gameSave.id),
          storage.getUpgrades(gameSave.id),
        ]);
        
        const candiesPerSecond = calculateCandiesPerSecond(buildings, upgrades);
        res.json({ candiesAccrued: 0, gameSave: { ...gameSave, candiesPerSecond } });
      }
    } catch (error) {
      console.error("Error processing active tick:", error);
      res.status(500).json({ message: "Failed to process active tick" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
