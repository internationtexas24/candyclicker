import { sql, relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  decimal,
  boolean,
  unique,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (updated for custom auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: varchar("username").unique(),
  email: varchar("email").unique(),
  password: varchar("password"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Game saves table
export const gameSaves = pgTable("game_saves", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  candies: decimal("candies", { precision: 20, scale: 0 }).notNull().default('0'),
  totalCandies: decimal("total_candies", { precision: 20, scale: 0 }).notNull().default('0'),
  totalClicks: integer("total_clicks").notNull().default(0),
  clickPower: integer("click_power").notNull().default(1),
  candiesPerSecond: decimal("candies_per_second", { precision: 10, scale: 2 }).notNull().default('0'),
  playtimeSeconds: integer("playtime_seconds").notNull().default(0),
  lastSaved: timestamp("last_saved").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  // Index for leaderboard queries (most important - rank by total candies)
  index("IDX_game_saves_total_candies").on(table.totalCandies),
  // Index for user lookup
  index("IDX_game_saves_user_id").on(table.userId),
  // Compound index for leaderboard with user info
  index("IDX_game_saves_leaderboard").on(table.totalCandies, table.userId, table.updatedAt),
]);

// Buildings table
export const buildings = pgTable("buildings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameSaveId: varchar("game_save_id").notNull().references(() => gameSaves.id, { onDelete: 'cascade' }),
  type: varchar("type").notNull(), // 'candyMakers', 'candyMachines', 'candyFactories', etc.
  count: integer("count").notNull().default(0),
  level: integer("level").notNull().default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => ({
  // Unique constraint for game_save_id + type combination
  gameTypeUnique: unique("game_type_unique").on(table.gameSaveId, table.type),
}));

// Upgrades table
export const upgrades = pgTable("upgrades", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameSaveId: varchar("game_save_id").notNull().references(() => gameSaves.id, { onDelete: 'cascade' }),
  type: varchar("type").notNull(), // 'sugarRushFingers', 'happyCandyMakers', etc.
  purchased: boolean("purchased").notNull().default(false),
  purchasedAt: timestamp("purchased_at"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => ({
  // Unique constraint for game_save_id + type combination
  gameTypeUnique: unique("upgrade_game_type_unique").on(table.gameSaveId, table.type),
}));

// Achievements table
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameSaveId: varchar("game_save_id").notNull().references(() => gameSaves.id, { onDelete: 'cascade' }),
  type: varchar("type").notNull(), // 'sweetStart', 'clickMaster', etc.
  unlockedAt: timestamp("unlocked_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  gameSaves: many(gameSaves),
}));

export const gameSavesRelations = relations(gameSaves, ({ one, many }) => ({
  user: one(users, {
    fields: [gameSaves.userId],
    references: [users.id],
  }),
  buildings: many(buildings),
  upgrades: many(upgrades),
  achievements: many(achievements),
}));

export const buildingsRelations = relations(buildings, ({ one }) => ({
  gameSave: one(gameSaves, {
    fields: [buildings.gameSaveId],
    references: [gameSaves.id],
  }),
}));

export const upgradesRelations = relations(upgrades, ({ one }) => ({
  gameSave: one(gameSaves, {
    fields: [upgrades.gameSaveId],
    references: [gameSaves.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  gameSave: one(gameSaves, {
    fields: [achievements.gameSaveId],
    references: [gameSaves.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  username: z.string().min(3).max(50),
  password: z.string().min(6).max(100),
  email: z.string().email().optional(),
});

export const insertGameSaveSchema = createInsertSchema(gameSaves).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBuildingSchema = createInsertSchema(buildings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUpgradeSchema = createInsertSchema(upgrades).omit({
  id: true,
  createdAt: true,
  purchasedAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  createdAt: true,
  unlockedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type PublicUser = Omit<User, 'password'>;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type LoginUser = Pick<InsertUser, 'username' | 'password'>;
export type GameSave = typeof gameSaves.$inferSelect;
export type InsertGameSave = z.infer<typeof insertGameSaveSchema>;
export type Building = typeof buildings.$inferSelect;
export type InsertBuilding = z.infer<typeof insertBuildingSchema>;
export type Upgrade = typeof upgrades.$inferSelect;
export type InsertUpgrade = z.infer<typeof insertUpgradeSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;

// Leaderboard types
export type LeaderboardEntry = {
  rank: number;
  userId: string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  totalCandies: string;
  candiesPerSecond: string;
  totalClicks: number;
  playtimeSeconds: number;
  updatedAt: Date | null;
};
