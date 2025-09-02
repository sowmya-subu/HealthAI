import { 
  type User, 
  type InsertUser,
  type IntakeResponse,
  type InsertIntakeResponse,
  type DailyLog,
  type InsertDailyLog,
  type UserHabit,
  type InsertUserHabit,
  type Insight,
  type InsertInsight
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Intake operations
  createIntakeResponse(response: InsertIntakeResponse): Promise<IntakeResponse>;
  getIntakeResponseByEmail(email: string): Promise<IntakeResponse | undefined>;

  // Daily log operations
  createDailyLog(log: InsertDailyLog): Promise<DailyLog>;
  getDailyLogsByUserId(userId: string): Promise<DailyLog[]>;
  getDailyLogByUserAndDate(userId: string, date: string): Promise<DailyLog | undefined>;
  updateDailyLog(id: string, updates: Partial<InsertDailyLog>): Promise<DailyLog | undefined>;

  // User habits operations
  createUserHabit(habit: InsertUserHabit): Promise<UserHabit>;
  getUserHabitsByUserId(userId: string): Promise<UserHabit[]>;
  updateUserHabit(id: string, updates: Partial<InsertUserHabit>): Promise<UserHabit | undefined>;

  // Insights operations
  createInsight(insight: InsertInsight): Promise<Insight>;
  getInsightsByUserId(userId: string): Promise<Insight[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private intakeResponses: Map<string, IntakeResponse>;
  private dailyLogs: Map<string, DailyLog>;
  private userHabits: Map<string, UserHabit>;
  private insights: Map<string, Insight>;

  constructor() {
    this.users = new Map();
    this.intakeResponses = new Map();
    this.dailyLogs = new Map();
    this.userHabits = new Map();
    this.insights = new Map();
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      name: insertUser.name || null
    };
    this.users.set(id, user);
    return user;
  }

  // Intake operations
  async createIntakeResponse(insertResponse: InsertIntakeResponse): Promise<IntakeResponse> {
    const id = randomUUID();
    const response: IntakeResponse = {
      ...insertResponse,
      id,
      createdAt: new Date(),
      userId: insertResponse.userId || null
    };
    this.intakeResponses.set(id, response);
    return response;
  }

  async getIntakeResponseByEmail(email: string): Promise<IntakeResponse | undefined> {
    return Array.from(this.intakeResponses.values()).find(response => response.email === email);
  }

  // Daily log operations
  async createDailyLog(insertLog: InsertDailyLog): Promise<DailyLog> {
    const id = randomUUID();
    const log: DailyLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
      userId: insertLog.userId || null,
      waterIntake: insertLog.waterIntake || null,
      mood: insertLog.mood || null,
      sleepHours: insertLog.sleepHours || null,
      gutHealth: insertLog.gutHealth || null,
      mealsLogged: insertLog.mealsLogged || null,
      habitCompleted: insertLog.habitCompleted || null
    };
    this.dailyLogs.set(id, log);
    return log;
  }

  async getDailyLogsByUserId(userId: string): Promise<DailyLog[]> {
    return Array.from(this.dailyLogs.values()).filter(log => log.userId === userId);
  }

  async getDailyLogByUserAndDate(userId: string, date: string): Promise<DailyLog | undefined> {
    return Array.from(this.dailyLogs.values()).find(log => log.userId === userId && log.date === date);
  }

  async updateDailyLog(id: string, updates: Partial<InsertDailyLog>): Promise<DailyLog | undefined> {
    const log = this.dailyLogs.get(id);
    if (log) {
      const updatedLog = { ...log, ...updates };
      this.dailyLogs.set(id, updatedLog);
      return updatedLog;
    }
    return undefined;
  }

  // User habits operations
  async createUserHabit(insertHabit: InsertUserHabit): Promise<UserHabit> {
    const id = randomUUID();
    const habit: UserHabit = {
      ...insertHabit,
      id,
      createdAt: new Date(),
      userId: insertHabit.userId || null,
      isActive: insertHabit.isActive ?? true
    };
    this.userHabits.set(id, habit);
    return habit;
  }

  async getUserHabitsByUserId(userId: string): Promise<UserHabit[]> {
    return Array.from(this.userHabits.values()).filter(habit => habit.userId === userId && habit.isActive);
  }

  async updateUserHabit(id: string, updates: Partial<InsertUserHabit>): Promise<UserHabit | undefined> {
    const habit = this.userHabits.get(id);
    if (habit) {
      const updatedHabit = { ...habit, ...updates };
      this.userHabits.set(id, updatedHabit);
      return updatedHabit;
    }
    return undefined;
  }

  // Insights operations
  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const id = randomUUID();
    const insight: Insight = {
      ...insertInsight,
      id,
      createdAt: new Date(),
      userId: insertInsight.userId || null,
      recommendation: insertInsight.recommendation || null
    };
    this.insights.set(id, insight);
    return insight;
  }

  async getInsightsByUserId(userId: string): Promise<Insight[]> {
    return Array.from(this.insights.values()).filter(insight => insight.userId === userId);
  }
}

export const storage = new MemStorage();
