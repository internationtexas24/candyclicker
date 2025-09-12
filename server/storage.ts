import {
  users,
  gameSaves,
  buildings,
  upgrades,
  achievements,
  type User,
  type UpsertUser,
  type GameSave,
  type InsertGameSave,
  type Building,
  type InsertBuilding,
  type Upgrade,
  type InsertUpgrade,
  type Achievement,
  type InsertAchievement,
} from "@shared/schema";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Game save operations
  getGameSave(userId: string): Promise<GameSave | undefined>;
  createGameSave(gameSave: InsertGameSave): Promise<GameSave>;
  updateGameSave(userId: string, updates: Partial<GameSave>): Promise<GameSave>;
  
  // Building operations
  getBuildings(gameSaveId: string): Promise<Building[]>;
  upsertBuilding(building: InsertBuilding): Promise<Building>;
  
  // Upgrade operations
  getUpgrades(gameSaveId: string): Promise<Upgrade[]>;
  purchaseUpgrade(upgrade: InsertUpgrade): Promise<Upgrade>;
  
  // Achievement operations
  getAchievements(gameSaveId: string): Promise<Achievement[]>;
  unlockAchievement(achievement: InsertAchievement): Promise<Achievement>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Game save operations
  async getGameSave(userId: string): Promise<GameSave | undefined> {
    const [gameSave] = await db
      .select()
      .from(gameSaves)
      .where(eq(gameSaves.userId, userId));
    return gameSave;
  }

  async createGameSave(gameSaveData: InsertGameSave): Promise<GameSave> {
    const [gameSave] = await db
      .insert(gameSaves)
      .values(gameSaveData)
      .returning();
    return gameSave;
  }

  async updateGameSave(userId: string, updates: Partial<GameSave>): Promise<GameSave> {
    const [gameSave] = await db
      .update(gameSaves)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(gameSaves.userId, userId))
      .returning();
    return gameSave;
  }

  // Building operations
  async getBuildings(gameSaveId: string): Promise<Building[]> {
    return await db
      .select()
      .from(buildings)
      .where(eq(buildings.gameSaveId, gameSaveId));
  }

  async upsertBuilding(buildingData: InsertBuilding): Promise<Building> {
    const [building] = await db
      .insert(buildings)
      .values(buildingData)
      .onConflictDoUpdate({
        target: [buildings.gameSaveId, buildings.type],
        set: {
          ...buildingData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return building;
  }

  // Upgrade operations
  async getUpgrades(gameSaveId: string): Promise<Upgrade[]> {
    return await db
      .select()
      .from(upgrades)
      .where(eq(upgrades.gameSaveId, gameSaveId));
  }

  async purchaseUpgrade(upgradeData: InsertUpgrade): Promise<Upgrade> {
    const [upgrade] = await db
      .insert(upgrades)
      .values({
        ...upgradeData,
        purchased: true,
        purchasedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [upgrades.gameSaveId, upgrades.type],
        set: {
          purchased: true,
          purchasedAt: new Date(),
        },
      })
      .returning();
    return upgrade;
  }

  // Achievement operations
  async getAchievements(gameSaveId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.gameSaveId, gameSaveId));
  }

  async unlockAchievement(achievementData: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db
      .insert(achievements)
      .values(achievementData)
      .onConflictDoNothing()
      .returning();
    return achievement;
  }
}

export const storage = new DatabaseStorage();
