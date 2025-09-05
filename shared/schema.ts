import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean, index, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table - Required for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - Compatible with Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").unique().notNull(),
  password: text("password"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  profileImageUrl: text("profile_image_url"),
  // Community profile fields
  nickname: text("nickname"),
  avatar: text("avatar"), // URL or emoji
  bio: text("bio"),
  // Privacy preferences
  defaultPrivacy: text("default_privacy").default("private"), // private, group, public
  allowDirectMessages: boolean("allow_direct_messages").default(true),
  showInDirectory: boolean("show_in_directory").default(false),
  // Gamification
  totalXP: integer("total_xp").default(0),
  currentStreak: integer("current_streak").default(0),
  longestStreak: integer("longest_streak").default(0),
  lastCheckInDate: text("last_check_in_date"), // YYYY-MM-DD format
  // Preferences
  completedOnboarding: boolean("completed_onboarding").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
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
  // Community sharing options
  notes: text("notes"), // optional daily notes
  photo: text("photo"), // optional photo URL
  shareLevel: text("share_level").default("private"), // private, group, public
  xpEarned: integer("xp_earned").default(0), // XP earned this day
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

// Community and Group Features
export const groups = pgTable("groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type").default("public"), // public, private
  creatorId: varchar("creator_id").references(() => users.id),
  memberCount: integer("member_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const groupMembers = pgTable("group_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  groupId: varchar("group_id").references(() => groups.id),
  userId: varchar("user_id").references(() => users.id),
  role: text("role").default("member"), // member, admin, creator
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const challenges = pgTable("challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  type: text("type").notNull(), // fiber_fix, hydration_boost, sleep_routine, etc
  duration: integer("duration").notNull(), // days
  xpReward: integer("xp_reward").default(50),
  isGlobal: boolean("is_global").default(true), // false for group-specific challenges
  groupId: varchar("group_id").references(() => groups.id), // null for global challenges
  creatorId: varchar("creator_id").references(() => users.id),
  startDate: text("start_date"), // YYYY-MM-DD format
  endDate: text("end_date"), // YYYY-MM-DD format
  participantCount: integer("participant_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const challengeParticipants = pgTable("challenge_participants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  challengeId: varchar("challenge_id").references(() => challenges.id),
  userId: varchar("user_id").references(() => users.id),
  progress: integer("progress").default(0), // days completed
  isCompleted: boolean("is_completed").default(false),
  completedAt: timestamp("completed_at"),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const badges = pgTable("badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(), // emoji or icon name
  type: text("type").notNull(), // streak, challenge, milestone
  requirement: integer("requirement"), // days for streak, XP for milestone, etc
  xpValue: integer("xp_value").default(10),
  rarity: text("rarity").default("common"), // common, rare, epic, legendary
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userBadges = pgTable("user_badges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  badgeId: varchar("badge_id").references(() => badges.id),
  earnedAt: timestamp("earned_at").defaultNow().notNull(),
});

export const communityPosts = pgTable("community_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  groupId: varchar("group_id").references(() => groups.id), // null for public posts
  challengeId: varchar("challenge_id").references(() => challenges.id), // if related to challenge
  type: text("type").notNull(), // checkin, badge_earned, challenge_completed, milestone, general
  content: text("content"),
  photo: text("photo"), // optional photo URL
  visibility: text("visibility").default("group"), // private, group, public
  metadata: text("metadata"), // JSON string for additional data
  reactions: text("reactions").array().default(sql`'{}'::text[]`), // array of emoji reactions
  isAnonymous: boolean("is_anonymous").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const postReactions = pgTable("post_reactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  postId: varchar("post_id").references(() => communityPosts.id),
  userId: varchar("user_id").references(() => users.id),
  reaction: text("reaction").notNull(), // emoji
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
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

export const insertGroupSchema = createInsertSchema(groups).omit({
  id: true,
  createdAt: true,
});

export const insertGroupMemberSchema = createInsertSchema(groupMembers).omit({
  id: true,
  joinedAt: true,
});

export const insertChallengeSchema = createInsertSchema(challenges).omit({
  id: true,
  createdAt: true,
});

export const insertChallengeParticipantSchema = createInsertSchema(challengeParticipants).omit({
  id: true,
  joinedAt: true,
});

export const insertBadgeSchema = createInsertSchema(badges).omit({
  id: true,
  createdAt: true,
});

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  earnedAt: true,
});

export const insertCommunityPostSchema = createInsertSchema(communityPosts).omit({
  id: true,
  createdAt: true,
});

export const insertPostReactionSchema = createInsertSchema(postReactions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

export type IntakeResponse = typeof intakeResponses.$inferSelect;
export type InsertIntakeResponse = z.infer<typeof insertIntakeResponseSchema>;

export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;

export type UserHabit = typeof userHabits.$inferSelect;
export type InsertUserHabit = z.infer<typeof insertUserHabitSchema>;

export type Insight = typeof insights.$inferSelect;
export type InsertInsight = z.infer<typeof insertInsightSchema>;

export type Group = typeof groups.$inferSelect;
export type InsertGroup = z.infer<typeof insertGroupSchema>;

export type GroupMember = typeof groupMembers.$inferSelect;
export type InsertGroupMember = z.infer<typeof insertGroupMemberSchema>;

export type Challenge = typeof challenges.$inferSelect;
export type InsertChallenge = z.infer<typeof insertChallengeSchema>;

export type ChallengeParticipant = typeof challengeParticipants.$inferSelect;
export type InsertChallengeParticipant = z.infer<typeof insertChallengeParticipantSchema>;

export type Badge = typeof badges.$inferSelect;
export type InsertBadge = z.infer<typeof insertBadgeSchema>;

export type UserBadge = typeof userBadges.$inferSelect;
export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;

export type CommunityPost = typeof communityPosts.$inferSelect;
export type InsertCommunityPost = z.infer<typeof insertCommunityPostSchema>;

export type PostReaction = typeof postReactions.$inferSelect;
export type InsertPostReaction = z.infer<typeof insertPostReactionSchema>;
