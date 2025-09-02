import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertIntakeResponseSchema, 
  insertDailyLogSchema,
  insertUserSchema,
  insertUserHabitSchema,
  insertInsightSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Intake form submission
  app.post("/api/intake", async (req, res) => {
    try {
      const validatedData = insertIntakeResponseSchema.parse(req.body);
      
      // Create or get user by email
      let user = await storage.getUserByEmail(validatedData.email);
      if (!user) {
        user = await storage.createUser({
          email: validatedData.email,
          name: null
        });
      }

      // Store intake response
      const response = await storage.createIntakeResponse({
        ...validatedData,
        userId: user.id
      });

      // Generate insights based on responses
      const insights = await generateInsights(user.id, validatedData);
      
      // Generate recommended habit
      const habit = await generateRecommendedHabit(user.id, validatedData);

      res.json({ 
        success: true, 
        userId: user.id,
        insights,
        recommendedHabit: habit
      });
    } catch (error) {
      console.error("Intake submission error:", error);
      res.status(400).json({ error: "Invalid intake data" });
    }
  });

  // Get insights for user
  app.get("/api/insights/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const insights = await storage.getInsightsByUserId(userId);
      res.json(insights);
    } catch (error) {
      console.error("Get insights error:", error);
      res.status(500).json({ error: "Failed to retrieve insights" });
    }
  });

  // Daily log submission
  app.post("/api/log", async (req, res) => {
    try {
      const validatedData = insertDailyLogSchema.parse(req.body);
      
      // Check if log already exists for this user and date
      const existingLog = await storage.getDailyLogByUserAndDate(
        validatedData.userId!, 
        validatedData.date
      );

      let log;
      if (existingLog) {
        // Update existing log
        log = await storage.updateDailyLog(existingLog.id, validatedData);
      } else {
        // Create new log
        log = await storage.createDailyLog(validatedData);
      }

      res.json({ success: true, log });
    } catch (error) {
      console.error("Daily log error:", error);
      res.status(400).json({ error: "Invalid log data" });
    }
  });

  // Get daily logs for user
  app.get("/api/logs/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const logs = await storage.getDailyLogsByUserId(userId);
      res.json(logs);
    } catch (error) {
      console.error("Get logs error:", error);
      res.status(500).json({ error: "Failed to retrieve logs" });
    }
  });

  // Get user habits
  app.get("/api/habits/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const habits = await storage.getUserHabitsByUserId(userId);
      res.json(habits);
    } catch (error) {
      console.error("Get habits error:", error);
      res.status(500).json({ error: "Failed to retrieve habits" });
    }
  });

  // Mark habit as complete
  app.post("/api/habits/:habitId/complete", async (req, res) => {
    try {
      const { habitId } = req.params;
      const { userId, date } = req.body;

      // Update daily log to mark habit as completed
      const existingLog = await storage.getDailyLogByUserAndDate(userId, date);
      
      if (existingLog) {
        await storage.updateDailyLog(existingLog.id, { habitCompleted: true });
      } else {
        await storage.createDailyLog({
          userId,
          date,
          habitCompleted: true
        });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Complete habit error:", error);
      res.status(400).json({ error: "Failed to complete habit" });
    }
  });

  // Placeholder for future AI image analysis
  app.post("/api/analyze-plate", async (req, res) => {
    // Placeholder endpoint for future food plate image analysis
    res.json({ 
      message: "Image analysis coming soon!",
      estimatedComposition: {
        vegetables: "40%",
        protein: "30%",
        grains: "30%"
      },
      suggestion: "Great balance! Consider adding a handful of leafy greens next time."
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Rule-based insights generation
async function generateInsights(userId: string, responses: any) {
  const insights = [];

  // Sleep insight
  if (responses.sleepQuality === "poor") {
    const sleepInsight = await storage.createInsight({
      userId,
      title: "Sleep Pattern Insight",
      description: "Your sleep challenges might be affecting your digestive rhythm. Your gut has its own clock, and irregular sleep can throw it off balance.",
      insightType: "sleep",
      recommendation: "Try winding down 30 minutes earlier with some herbal tea."
    });
    insights.push(sleepInsight);
  }

  // Digestion insight
  if (responses.digestionHealth === "bloated" || responses.digestionHealth === "uncomfortable") {
    const digestionInsight = await storage.createInsight({
      userId,
      title: "Digestion Connection",
      description: "I noticed you mentioned some digestive discomfort. This often connects to eating patterns and stress levels. Small changes can make a big difference.",
      insightType: "digestion",
      recommendation: "Try eating your largest meal when you're most relaxed."
    });
    insights.push(digestionInsight);
  }

  // Energy insight
  if (responses.energyLevel === "low" || responses.energyLevel === "variable") {
    const energyInsight = await storage.createInsight({
      userId,
      title: "Energy Balance",
      description: "Your energy patterns suggest your body might benefit from more consistent meal timing and gentle movement throughout the day.",
      insightType: "energy",
      recommendation: "Consider eating smaller, more frequent meals and taking short walks after eating."
    });
    insights.push(energyInsight);
  }

  return insights;
}

// Generate recommended daily habit
async function generateRecommendedHabit(userId: string, responses: any) {
  let habitType = "morning_hydration";
  let title = "Mindful Morning Hydration";
  let description = "Start each day with a warm glass of water";

  // Customize habit based on responses
  if (responses.digestionHealth === "bloated") {
    habitType = "mindful_eating";
    title = "Mindful Eating Practice";
    description = "Take 5 deep breaths before each meal and chew slowly";
  } else if (responses.sleepQuality === "poor") {
    habitType = "evening_routine";
    title = "Gentle Evening Wind-down";
    description = "Create a 30-minute tech-free routine before bed";
  } else if (responses.energyLevel === "low") {
    habitType = "movement_break";
    title = "Gentle Movement Breaks";
    description = "Take a 5-minute walk or stretch every 2 hours";
  }

  const habit = await storage.createUserHabit({
    userId,
    habitType,
    title,
    description,
    isActive: true
  });

  return habit;
}
