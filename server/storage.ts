import {
  users,
  gameSaves,
  buildings,
  upgrades,
  achievements,
  type User,
  type UpsertUser,
  type InsertUser,
  type GameSave,
  type InsertGameSave,
  type Building,
  type InsertBuilding,
  type Upgrade,
  type InsertUpgrade,
  type Achievement,
  type InsertAchievement,
} from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User operations (updated for custom auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail?(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  upsertUser(user: UpsertUser): Promise<User>;
  sessionStore: session.Store;
  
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
  sessionStore: session.Store;

  constructor() {
    const PostgresSessionStore = connectPg(session);
    this.sessionStore = new PostgresSessionStore({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: true,
      tableName: 'sessions',
    });
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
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
