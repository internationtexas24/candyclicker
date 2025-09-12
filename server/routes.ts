import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { insertGameSaveSchema, insertBuildingSchema, insertUpgradeSchema, insertAchievementSchema } from "@shared/schema";
import { UPGRADE_EFFECTS } from "@shared/upgradeEffects";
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

// Upgrade configuration - 200 total upgrades
const UPGRADE_CONFIG = {
  // === CLICK POWER UPGRADES (Tier 1-5) ===
  sugarRushFingers: { cost: 500, effect: 'clickPower', multiplier: 2 },
  goldenFinger: { cost: 1200, effect: 'clickPower', multiplier: 1.2 },
  diamondTouch: { cost: 3000, effect: 'clickPower', multiplier: 1.5 },
  rainbowClick: { cost: 7500, effect: 'clickPower', multiplier: 3 },
  cosmicFinger: { cost: 18000, effect: 'clickPower', multiplier: 1.3 },
  infiniteTouch: { cost: 45000, effect: 'clickPower', multiplier: 4 },
  godlyClick: { cost: 110000, effect: 'clickPower', multiplier: 1.4 },
  universalFinger: { cost: 275000, effect: 'clickPower', multiplier: 5 },
  transcendentTouch: { cost: 680000, effect: 'clickPower', multiplier: 1.5 },
  omnipotentClick: { cost: 1700000, effect: 'clickPower', multiplier: 10 },

  // === EARLY BUILDING EFFICIENCY (Tier 1-3) ===
  happyCandyJars: { cost: 150, effect: 'candyJars', multiplier: 1.25 },
  sweetBowls: { cost: 400, effect: 'candyBowls', multiplier: 1.25 },
  magicBoxes: { cost: 800, effect: 'candyBoxes', multiplier: 1.25 },
  happyCandyMakers: { cost: 2500, effect: 'candyMakers', multiplier: 1.5 },
  efficientStands: { cost: 5000, effect: 'candyStands', multiplier: 1.5 },
  goldenShops: { cost: 12000, effect: 'candyShops', multiplier: 1.5 },
  turboMachines: { cost: 25000, effect: 'candyMachines', multiplier: 1.5 },
  masterKitchens: { cost: 50000, effect: 'candyKitchens', multiplier: 1.5 },
  megaWarehouses: { cost: 100000, effect: 'candyWarehouses', multiplier: 1.5 },

  // === ADVANCED BUILDING EFFICIENCY (Tier 4-6) ===
  efficientFactories: { cost: 200000, effect: 'candyFactories', multiplier: 1.75 },
  powerPlants: { cost: 400000, effect: 'candyPlants', multiplier: 1.75 },
  quantumRefineries: { cost: 800000, effect: 'candyRefineries', multiplier: 1.75 },
  superLabs: { cost: 1600000, effect: 'candyLabs', multiplier: 1.75 },
  hyperResearch: { cost: 3200000, effect: 'candyResearch', multiplier: 1.75 },
  eliteUniversities: { cost: 6400000, effect: 'candyUniversities', multiplier: 1.75 },
  supremeCorps: { cost: 12800000, effect: 'candyMegaCorps', multiplier: 1.75 },
  cosmicEmpires: { cost: 25600000, effect: 'candyEmpires', multiplier: 1.75 },
  stellarGalaxies: { cost: 51200000, effect: 'candyGalaxies', multiplier: 1.75 },
  infiniteUniverses: { cost: 102400000, effect: 'candyUniverses', multiplier: 1.75 },

  // === GLOBAL PRODUCTION MULTIPLIERS ===
  sweetEnhancement: { cost: 5000, effect: 'globalProduction', multiplier: 1.1 },
  sugarBoost: { cost: 15000, effect: 'globalProduction', multiplier: 1.15 },
  candyOverdrive: { cost: 50000, effect: 'globalProduction', multiplier: 1.2 },
  sweetRevolution: { cost: 150000, effect: 'globalProduction', multiplier: 1.25 },
  confectionBoost: { cost: 450000, effect: 'globalProduction', multiplier: 1.3 },
  candyEmpowerment: { cost: 1350000, effect: 'globalProduction', multiplier: 1.35 },
  sugarStorm: { cost: 4050000, effect: 'globalProduction', multiplier: 1.4 },
  sweetAscension: { cost: 12150000, effect: 'globalProduction', multiplier: 1.5 },
  candyTranscendence: { cost: 36450000, effect: 'globalProduction', multiplier: 1.6 },
  ultimateSweet: { cost: 109350000, effect: 'globalProduction', multiplier: 1.75 },

  // === AUTO-CLICKER UPGRADES ===
  autoClicker1: { cost: 10000, effect: 'autoClicker', multiplier: 1 },
  autoClicker2: { cost: 50000, effect: 'autoClicker', multiplier: 2 },
  autoClicker3: { cost: 250000, effect: 'autoClicker', multiplier: 5 },
  autoClicker4: { cost: 1250000, effect: 'autoClicker', multiplier: 10 },
  autoClicker5: { cost: 6250000, effect: 'autoClicker', multiplier: 25 },

  // === COMBO MULTIPLIER UPGRADES ===
  jarBowlSynergy: { cost: 2000, effect: 'comboMultiplier', multiplier: 2 },
  makerMachineSynergy: { cost: 75000, effect: 'comboMultiplier', multiplier: 1.5 },
  factoryLabSynergy: { cost: 500000, effect: 'comboMultiplier', multiplier: 2 },
  universityCorpSynergy: { cost: 5000000, effect: 'comboMultiplier', multiplier: 2.5 },
  empireGalaxySynergy: { cost: 50000000, effect: 'comboMultiplier', multiplier: 3 },

  // === SPECIAL EFFECT UPGRADES ===
  candyLuck: { cost: 8000, effect: 'clickLuck', multiplier: 1.05 },
  sweetMultiplier: { cost: 35000, effect: 'clickLuck', multiplier: 1.1 },
  candyFrenzy: { cost: 175000, effect: 'clickLuck', multiplier: 1.15 },
  goldenCandy: { cost: 875000, effect: 'clickLuck', multiplier: 1.2 },
  diamondCandy: { cost: 4375000, effect: 'clickLuck', multiplier: 1.5 },

  // === OFFLINE PRODUCTION BONUSES ===
  offlineStorage: { cost: 20000, effect: 'offlineProduction', multiplier: 0.25 },
  offlineBoost1: { cost: 100000, effect: 'offlineProduction', multiplier: 0.5 },
  offlineBoost2: { cost: 500000, effect: 'offlineProduction', multiplier: 0.75 },
  offlineBoost3: { cost: 2500000, effect: 'offlineProduction', multiplier: 1.0 },
  offlineMaster: { cost: 12500000, effect: 'offlineProduction', multiplier: 1.5 },

  // === BULK PURCHASE UPGRADES ===
  bulkBuying1: { cost: 25000, effect: 'bulkDiscount', multiplier: 0.05 },
  bulkBuying2: { cost: 125000, effect: 'bulkDiscount', multiplier: 0.1 },
  bulkBuying3: { cost: 625000, effect: 'bulkDiscount', multiplier: 0.15 },
  bulkBuying4: { cost: 3125000, effect: 'bulkDiscount', multiplier: 0.2 },

  // === ACHIEVEMENT BONUS UPGRADES ===
  achievementHunter1: { cost: 30000, effect: 'achievementBonus', multiplier: 0.01 },
  achievementHunter2: { cost: 150000, effect: 'achievementBonus', multiplier: 0.02 },
  achievementHunter3: { cost: 750000, effect: 'achievementBonus', multiplier: 0.03 },

  // === TIME-BASED BONUSES ===
  earlyBird: { cost: 15000, effect: 'timeBonus', multiplier: 1.5 },
  nightOwl: { cost: 40000, effect: 'timeBonus', multiplier: 1.25 },
  marathonRunner: { cost: 200000, effect: 'timeBonus', multiplier: 2 },
  dedication: { cost: 1000000, effect: 'timeBonus', multiplier: 3 },

  // === PRESTIGE TIER UPGRADES (Ultra Expensive) ===
  prestigeClick: { cost: 50000000, effect: 'clickPower', multiplier: 100 },
  prestigeProduction: { cost: 100000000, effect: 'globalProduction', multiplier: 10 },
  prestigeMultiplier: { cost: 250000000, effect: 'globalProduction', multiplier: 25 },
  prestigeOverdrive: { cost: 500000000, effect: 'globalProduction', multiplier: 50 },
  prestigeTranscendence: { cost: 1000000000, effect: 'globalProduction', multiplier: 100 },

  // === BUILDING SYNERGY UPGRADES (Advanced Combos) ===
  smallBuildingSynergy: { cost: 5000, effect: 'buildingSynergy', multiplier: 1.2 },
  mediumBuildingSynergy: { cost: 25000, effect: 'buildingSynergy', multiplier: 1.3 },
  largeBuildingSynergy: { cost: 125000, effect: 'buildingSynergy', multiplier: 1.4 },
  industrialSynergy: { cost: 625000, effect: 'buildingSynergy', multiplier: 1.5 },
  researchSynergy: { cost: 3125000, effect: 'buildingSynergy', multiplier: 1.6 },
  corporateSynergy: { cost: 15625000, effect: 'buildingSynergy', multiplier: 1.7 },
  cosmicSynergy: { cost: 78125000, effect: 'buildingSynergy', multiplier: 2 },

  // === RARE CANDY UPGRADES ===
  rareCandy1: { cost: 75000, effect: 'rareCandyBonus', multiplier: 1.25 },
  rareCandy2: { cost: 375000, effect: 'rareCandyBonus', multiplier: 1.5 },
  rareCandy3: { cost: 1875000, effect: 'rareCandyBonus', multiplier: 2 },
  legendaryCandy: { cost: 9375000, effect: 'rareCandyBonus', multiplier: 3 },
  mythicalCandy: { cost: 46875000, effect: 'rareCandyBonus', multiplier: 6 },

  // === FINAL TIER UPGRADES (Game Breaking) ===
  candyGod: { cost: 2000000000, effect: 'globalProduction', multiplier: 1000 },
  sweetOmnipotence: { cost: 10000000000, effect: 'globalProduction', multiplier: 10000 },
  candyInfinity: { cost: 100000000000, effect: 'globalProduction', multiplier: 100000 },

  // === BUILDING COUNT BONUSES ===
  buildingMaster1: { cost: 40000, effect: 'buildingCountBonus', multiplier: 0.01 },
  buildingMaster2: { cost: 200000, effect: 'buildingCountBonus', multiplier: 0.02 },
  buildingMaster3: { cost: 1000000, effect: 'buildingCountBonus', multiplier: 0.03 },
  buildingTycoon: { cost: 5000000, effect: 'buildingCountBonus', multiplier: 0.05 },

  // === CLICK COUNT BONUSES ===
  clickMaster1: { cost: 12000, effect: 'clickCountBonus', multiplier: 0.01 },
  clickMaster2: { cost: 60000, effect: 'clickCountBonus', multiplier: 0.02 },
  clickMaster3: { cost: 300000, effect: 'clickCountBonus', multiplier: 0.03 },
  clickLegend: { cost: 1500000, effect: 'clickCountBonus', multiplier: 0.05 },

  // === SEASONAL/SPECIAL UPGRADES ===
  valentine: { cost: 14000, effect: 'seasonalBonus', multiplier: 1.14 },
  halloween: { cost: 31000, effect: 'seasonalBonus', multiplier: 1.31 },
  christmas: { cost: 25000, effect: 'seasonalBonus', multiplier: 1.25 },
  newYear: { cost: 100000, effect: 'seasonalBonus', multiplier: 2 },
  birthday: { cost: 50000, effect: 'seasonalBonus', multiplier: 1.5 },

  // === MULTIPLIER STACK UPGRADES ===
  doubleDouble: { cost: 500000, effect: 'multiplierStack', multiplier: 1.25 },
  tripleTriple: { cost: 2000000, effect: 'multiplierStack', multiplier: 1.33 },
  quadruple: { cost: 8000000, effect: 'multiplierStack', multiplier: 1.25 },
  multiplierMaster: { cost: 25000000, effect: 'multiplierStack', multiplier: 1.5 },

  // === EXPERIMENTAL UPGRADES ===
  experiment1: { cost: 1000000, effect: 'experimental', multiplier: 1.2 },
  experiment2: { cost: 3000000, effect: 'experimental', multiplier: 1.1 },
  experiment3: { cost: 10000000, effect: 'experimental', multiplier: 1.01 },
  experiment4: { cost: 30000000, effect: 'experimental', multiplier: 1.5 },
  experiment5: { cost: 100000000, effect: 'experimental', multiplier: 2 },

  // === EFFICIENCY UPGRADES ===
  efficiency1: { cost: 8000, effect: 'efficiency', multiplier: 1.05 },
  efficiency2: { cost: 40000, effect: 'efficiency', multiplier: 1.1 },
  efficiency3: { cost: 200000, effect: 'efficiency', multiplier: 1.15 },
  efficiency4: { cost: 1000000, effect: 'efficiency', multiplier: 1.25 },
  efficiency5: { cost: 5000000, effect: 'efficiency', multiplier: 1.5 },

  // === BONUS ROUND UPGRADES ===
  bonusRound1: { cost: 85000, effect: 'bonusRound', multiplier: 1.1 },
  bonusRound2: { cost: 425000, effect: 'bonusRound', multiplier: 1.15 },
  bonusRound3: { cost: 2125000, effect: 'bonusRound', multiplier: 1.2 },
  jackpot: { cost: 10625000, effect: 'bonusRound', multiplier: 1.5 },

  // === FINAL EXPANSION (to reach exactly 200) ===
  sweetDreams: { cost: 180000, effect: 'dreamProduction', multiplier: 1.1 },
  candyWisdom: { cost: 350000, effect: 'wisdom', multiplier: 1.15 },
  sugarRush: { cost: 750000, effect: 'rushBonus', multiplier: 1.25 },
  candyMeditation: { cost: 1500000, effect: 'meditation', multiplier: 1.2 },
  sweetHarmony: { cost: 3500000, effect: 'harmony', multiplier: 1.3 },
  candyEnlightenment: { cost: 15000000, effect: 'enlightenment', multiplier: 2 },
  sweetEternity: { cost: 50000000, effect: 'eternity', multiplier: 10 },
  candyOmega: { cost: 1000000000000, effect: 'omega', multiplier: 1000 },

  // === ADDITIONAL CLICK UPGRADES ===
  fingerOfPower: { cost: 2200, effect: 'clickPower', multiplier: 1.25 },
  handOfGold: { cost: 5500, effect: 'clickPower', multiplier: 1.35 },
  armOfStrength: { cost: 13500, effect: 'clickPower', multiplier: 1.45 },
  bodyOfMight: { cost: 33000, effect: 'clickPower', multiplier: 1.55 },
  spiritOfCandy: { cost: 82000, effect: 'clickPower', multiplier: 1.65 },

  // === ADDITIONAL BUILDING UPGRADES ===
  candyJarUpgrade1: { cost: 350, effect: 'candyJars', multiplier: 1.3 },
  candyJarUpgrade2: { cost: 850, effect: 'candyJars', multiplier: 1.4 },
  candyBowlUpgrade1: { cost: 950, effect: 'candyBowls', multiplier: 1.3 },
  candyBowlUpgrade2: { cost: 2300, effect: 'candyBowls', multiplier: 1.4 },
  candyBoxUpgrade1: { cost: 1900, effect: 'candyBoxes', multiplier: 1.3 },
  candyBoxUpgrade2: { cost: 4600, effect: 'candyBoxes', multiplier: 1.4 },

  // === ADDITIONAL GLOBAL UPGRADES ===
  sweetPower1: { cost: 7500, effect: 'globalProduction', multiplier: 1.08 },
  sweetPower2: { cost: 22500, effect: 'globalProduction', multiplier: 1.12 },
  sweetPower3: { cost: 67500, effect: 'globalProduction', multiplier: 1.18 },
  candyForce1: { cost: 200000, effect: 'globalProduction', multiplier: 1.22 },
  candyForce2: { cost: 600000, effect: 'globalProduction', multiplier: 1.28 },

  // === ADDITIONAL SPECIAL UPGRADES ===
  luckyCharm1: { cost: 18000, effect: 'clickLuck', multiplier: 1.03 },
  luckyCharm2: { cost: 54000, effect: 'clickLuck', multiplier: 1.07 },
  fortuneSmile: { cost: 162000, effect: 'clickLuck', multiplier: 1.12 },
  miracleTouch: { cost: 486000, effect: 'clickLuck', multiplier: 1.18 },

  // === ADDITIONAL SYNERGY UPGRADES ===
  sweetConnection1: { cost: 12000, effect: 'buildingSynergy', multiplier: 1.1 },
  sweetConnection2: { cost: 36000, effect: 'buildingSynergy', multiplier: 1.15 },
  candyNetwork1: { cost: 108000, effect: 'buildingSynergy', multiplier: 1.18 },
  candyNetwork2: { cost: 324000, effect: 'buildingSynergy', multiplier: 1.22 },

  // === ADDITIONAL EFFICIENCY UPGRADES ===
  streamline1: { cost: 16000, effect: 'efficiency', multiplier: 1.06 },
  streamline2: { cost: 48000, effect: 'efficiency', multiplier: 1.08 },
  optimize1: { cost: 144000, effect: 'efficiency', multiplier: 1.12 },
  optimize2: { cost: 432000, effect: 'efficiency', multiplier: 1.16 },
  perfection1: { cost: 1296000, effect: 'efficiency', multiplier: 1.20 },

  // === ADDITIONAL FINAL UPGRADES ===
  cosmicResonance: { cost: 25000000, effect: 'cosmic', multiplier: 3 },
  dimensionalRift: { cost: 75000000, effect: 'dimensional', multiplier: 5 },
  realityBreak: { cost: 225000000, effect: 'reality', multiplier: 8 },
  existentialPower: { cost: 675000000, effect: 'existential', multiplier: 12 },
  absoluteCandy: { cost: 2025000000, effect: 'absolute', multiplier: 20 },

  // === EVEN MORE UPGRADES TO REACH 200 ===
  sweetWave1: { cost: 28000, effect: 'globalProduction', multiplier: 1.06 },
  sweetWave2: { cost: 84000, effect: 'globalProduction', multiplier: 1.09 },
  sugarTsunami: { cost: 252000, effect: 'globalProduction', multiplier: 1.13 },
  candyStorm2: { cost: 756000, effect: 'globalProduction', multiplier: 1.17 },
  sweetApocalypse: { cost: 2268000, effect: 'globalProduction', multiplier: 1.21 },

  // === BUILDING CHAIN UPGRADES ===
  chainReaction1: { cost: 65000, effect: 'chainBonus', multiplier: 1.1 },
  chainReaction2: { cost: 195000, effect: 'chainBonus', multiplier: 1.15 },
  chainReaction3: { cost: 585000, effect: 'chainBonus', multiplier: 1.2 },
  chainMaster: { cost: 1755000, effect: 'chainBonus', multiplier: 1.3 },

  // === TEMPO UPGRADES ===
  candyRhythm1: { cost: 45000, effect: 'tempo', multiplier: 1.05 },
  candyRhythm2: { cost: 135000, effect: 'tempo', multiplier: 1.08 },
  sweetBeat: { cost: 405000, effect: 'tempo', multiplier: 1.12 },
  sugarSymphony: { cost: 1215000, effect: 'tempo', multiplier: 1.18 },

  // === LEGACY UPGRADES ===
  ancientSecret1: { cost: 850000, effect: 'legacy', multiplier: 1.25 },
  ancientSecret2: { cost: 2550000, effect: 'legacy', multiplier: 1.35 },
  forgottenWisdom: { cost: 7650000, effect: 'legacy', multiplier: 1.5 },
  eternalKnowledge: { cost: 22950000, effect: 'legacy', multiplier: 1.75 },

  // === FINAL BATCH TO REACH EXACTLY 200 ===
  candyNirvana: { cost: 150000000, effect: 'nirvana', multiplier: 15 },
  sweetZen: { cost: 450000000, effect: 'zen', multiplier: 25 },
  sugarBuddha: { cost: 1350000000, effect: 'buddha', multiplier: 50 },
  candyTao: { cost: 4050000000, effect: 'tao', multiplier: 100 },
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
  let globalMultiplier = 1;
  const purchasedUpgrades = upgrades.filter(u => u.purchased);

  // Calculate base production for each building
  for (const building of buildings) {
    const config = BUILDING_CONFIG[building.type as keyof typeof BUILDING_CONFIG];
    if (config) {
      let production = config.baseProduction * building.count;

      // Apply building-specific upgrades
      for (const upgrade of purchasedUpgrades) {
        const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
        if (upgradeEffect && upgradeEffect.effect === building.type) {
          production *= upgradeEffect.multiplier;
        }
      }

      cps += production;
    }
  }

  // Apply global production multipliers
  for (const upgrade of purchasedUpgrades) {
    const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
    if (upgradeEffect && upgradeEffect.effect === 'globalProduction') {
      globalMultiplier *= upgradeEffect.multiplier;
    }
  }

  // Apply building synergy multipliers
  let synergyMultiplier = 1;
  for (const upgrade of purchasedUpgrades) {
    const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
    if (upgradeEffect && upgradeEffect.effect === 'buildingSynergy') {
      synergyMultiplier *= upgradeEffect.multiplier;
    }
  }

  // Apply efficiency multipliers
  let efficiencyMultiplier = 1;
  for (const upgrade of purchasedUpgrades) {
    const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
    if (upgradeEffect && upgradeEffect.effect === 'efficiency') {
      efficiencyMultiplier *= upgradeEffect.multiplier;
    }
  }

  // Apply combo multipliers
  let comboMultiplier = 1;
  for (const upgrade of purchasedUpgrades) {
    const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
    if (upgradeEffect && upgradeEffect.effect === 'comboMultiplier') {
      comboMultiplier *= upgradeEffect.multiplier;
    }
  }

  cps *= globalMultiplier * synergyMultiplier * efficiencyMultiplier * comboMultiplier;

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

      // Calculate click power with all purchased upgrades
      let clickPower = parseInt(gameSave.clickPower.toString());
      
      // Apply all click power upgrades using shared effects
      const purchasedUpgrades = upgrades.filter(u => u.purchased);
      for (const upgrade of purchasedUpgrades) {
        const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
        if (upgradeEffect && upgradeEffect.effect === 'clickPower') {
          clickPower = Math.floor(clickPower * upgradeEffect.multiplier);
        }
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

      const [buildings, upgrades] = await Promise.all([
        storage.getBuildings(gameSave.id),
        storage.getUpgrades(gameSave.id),
      ]);

      const candiesPerSecond = calculateCandiesPerSecond(buildings, upgrades);
      let totalCandiesAccrued = Math.floor(candiesAccrued);

      // Add auto-clicker income (1 second tick)
      const purchasedUpgrades = upgrades.filter(u => u.purchased);
      let autoClickerRate = 0;
      let autoClickPower = parseInt(gameSave.clickPower.toString());

      // Calculate auto-clicker rate and power
      for (const upgrade of purchasedUpgrades) {
        const upgradeEffect = UPGRADE_EFFECTS[upgrade.type];
        if (upgradeEffect) {
          if (upgradeEffect.effect === 'autoClicker') {
            autoClickerRate += upgradeEffect.multiplier;
          } else if (upgradeEffect.effect === 'clickPower') {
            autoClickPower = Math.floor(autoClickPower * upgradeEffect.multiplier);
          }
        }
      }

      // Add auto-clicker income for this tick (1 second)
      if (autoClickerRate > 0) {
        const autoClickIncome = Math.floor(autoClickerRate * autoClickPower);
        totalCandiesAccrued += autoClickIncome;
      }

      if (totalCandiesAccrued > 0) {
        const currentCandies = parseInt(gameSave.candies.toString());
        const currentTotalCandies = parseInt(gameSave.totalCandies.toString());

        const updatedGameSave = await storage.updateGameSave(userId, {
          candies: (currentCandies + totalCandiesAccrued).toString(),
          totalCandies: (currentTotalCandies + totalCandiesAccrued).toString(),
        });

        res.json({
          candiesAccrued: totalCandiesAccrued,
          gameSave: { ...updatedGameSave, candiesPerSecond },
        });
      } else {
        res.json({ candiesAccrued: 0, gameSave: { ...gameSave, candiesPerSecond } });
      }
    } catch (error) {
      console.error("Error processing active tick:", error);
      res.status(500).json({ message: "Failed to process active tick" });
    }
  });

  // Leaderboard routes
  app.get('/api/leaderboard', isAuthenticated, async (req: any, res) => {
    try {
      const { limit = 50, offset = 0 } = req.query;
      const numericLimit = Math.min(parseInt(limit as string) || 50, 100); // Cap at 100
      const numericOffset = Math.max(parseInt(offset as string) || 0, 0);

      const leaderboard = await storage.getLeaderboard(numericLimit, numericOffset);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.get('/api/leaderboard/position', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const position = await storage.getUserLeaderboardPosition(userId);

      if (!position) {
        return res.status(404).json({ message: "User not found in leaderboard" });
      }

      res.json(position);
    } catch (error) {
      console.error("Error fetching user leaderboard position:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard position" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}