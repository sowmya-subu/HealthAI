import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  name: text("name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const intakeResponses = pgTable("intake_responses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  email: text("email").notNull(),
  sleepQuality: text("sleep_quality").array().notNull(), // ["trouble_falling_asleep", "frequent_waking", "not_enough_hours"]
  energyLevel: text("energy_level").array().notNull(), // ["morning_fatigue", "afternoon_crashes", "evening_dips"]
  digestionHealth: text("digestion_health").array().notNull(), // ["bloating", "irregularity", "discomfort", "gas"]
  eatingHabits: text("eating_habits").array().notNull(), // ["cook_at_home", "eat_out", "skip_meals", "late_night_eating"]
  bodyConstitution: text("body_constitution").array().notNull(), // ["cold_sensitive", "heat_sensitive", "slender_build", "athletic_build", "solid_build", "high_energy", "calm_nature"]
  digestiveFire: text("digestive_fire").array().notNull(), // ["strong_appetite", "variable_appetite", "weak_appetite", "intense_hunger", "can_skip_meals", "crave_warm_foods", "crave_cold_foods"]
  eliminationPatterns: text("elimination_patterns").array().notNull(), // ["regular_daily", "irregular_timing", "constipated", "loose_stools", "comfortable", "gas_bloating"]
  foodReactions: text("food_reactions").array().notNull(), // ["dairy_sensitivity", "spice_sensitivity", "prefer_warm_foods", "raw_food_difficulty", "sweet_cravings", "caffeine_sensitivity", "good_food_tolerance"]
  dietaryRestrictions: text("dietary_restrictions").array().notNull(), // ["no_restrictions", "vegetarian", "vegan", "gluten_free", "dairy_free", "low_fodmap", "keto_low_carb", "intermittent_fasting", "nut_allergies"]
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyLogs = pgTable("daily_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  date: text("date").notNull(), // YYYY-MM-DD format
  waterIntake: integer("water_intake").default(0), // glasses
  mood: text("mood"), // emoji values or numeric scale
  sleepHours: text("sleep_hours"), // decimal hours like "7.5"
  gutHealth: text("gut_health"), // bloated, irregular, good, great
  mealsLogged: text("meals_logged").array().default(sql`'{}'::text[]`), // array of meal descriptions
  habitCompleted: boolean("habit_completed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userHabits = pgTable("user_habits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  habitType: text("habit_type").notNull(), // morning_hydration, mindful_eating, etc
  title: text("title").notNull(),
  description: text("description").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insights = pgTable("insights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  insightType: text("insight_type").notNull(), // sleep, digestion, energy, etc
  recommendation: text("recommendation"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertIntakeResponseSchema = createInsertSchema(intakeResponses).omit({
  id: true,
  createdAt: true,
});

export const insertDailyLogSchema = createInsertSchema(dailyLogs).omit({
  id: true,
  createdAt: true,
});

export const insertUserHabitSchema = createInsertSchema(userHabits).omit({
  id: true,
  createdAt: true,
});

export const insertInsightSchema = createInsertSchema(insights).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type IntakeResponse = typeof intakeResponses.$inferSelect;
export type InsertIntakeResponse = z.infer<typeof insertIntakeResponseSchema>;

export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;

export type UserHabit = typeof userHabits.$inferSelect;
export type InsertUserHabit = z.infer<typeof insertUserHabitSchema>;

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;
