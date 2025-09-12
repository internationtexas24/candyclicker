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
  type LeaderboardEntry,
} from "@shared/schema";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";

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
  
  // Leaderboard operations
  getLeaderboard(limit?: number, offset?: number): Promise<LeaderboardEntry[]>;
  getUserLeaderboardPosition(userId: string): Promise<{ rank: number; entry: LeaderboardEntry } | null>;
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

  // Leaderboard operations
  async getLeaderboard(limit: number = 50, offset: number = 0): Promise<LeaderboardEntry[]> {
    const results = await db
      .select({
        userId: users.id,
        username: users.username,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        totalCandies: gameSaves.totalCandies,
        candiesPerSecond: gameSaves.candiesPerSecond,
        totalClicks: gameSaves.totalClicks,
        playtimeSeconds: gameSaves.playtimeSeconds,
        updatedAt: gameSaves.updatedAt,
      })
      .from(gameSaves)
      .innerJoin(users, eq(gameSaves.userId, users.id))
      .orderBy(desc(gameSaves.totalCandies), desc(gameSaves.updatedAt))
      .limit(limit)
      .offset(offset);

    return results.map((result, index) => ({
      rank: offset + index + 1,
      userId: result.userId,
      username: result.username,
      firstName: result.firstName,
      lastName: result.lastName,
      profileImageUrl: result.profileImageUrl,
      totalCandies: result.totalCandies,
      candiesPerSecond: result.candiesPerSecond,
      totalClicks: result.totalClicks,
      playtimeSeconds: result.playtimeSeconds,
      updatedAt: result.updatedAt,
    }));
  }

  async getUserLeaderboardPosition(userId: string): Promise<{ rank: number; entry: LeaderboardEntry } | null> {
    // Get the user's game save
    const userGameSave = await this.getGameSave(userId);
    if (!userGameSave) {
      return null;
    }

    // Count how many users have more total candies than this user
    const [rankResult] = await db
      .select({
        rank: sql<number>`COUNT(*) + 1`.as('rank'),
      })
      .from(gameSaves)
      .where(sql`${gameSaves.totalCandies} > ${userGameSave.totalCandies}`);

    const rank = rankResult?.rank || 1;

    // Get the user information
    const user = await this.getUser(userId);
    if (!user) {
      return null;
    }

    const entry: LeaderboardEntry = {
      rank,
      userId: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      profileImageUrl: user.profileImageUrl,
      totalCandies: userGameSave.totalCandies,
      candiesPerSecond: userGameSave.candiesPerSecond,
      totalClicks: userGameSave.totalClicks,
      playtimeSeconds: userGameSave.playtimeSeconds,
      updatedAt: userGameSave.updatedAt,
    };

    return { rank, entry };
  }
}

export const storage = new DatabaseStorage();
