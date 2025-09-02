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

// Enhanced Ayurvedic insights generation
async function generateInsights(userId: string, responses: any) {
  const insights = [];

  // Determine dosha tendencies based on responses
  const doshaProfile = determineDoshaProfile(responses);

  // Sleep insight with Ayurvedic perspective
  const sleepIssues = responses.sleepQuality || [];
  if (sleepIssues.includes("trouble_falling_asleep") || sleepIssues.includes("frequent_waking") || sleepIssues.includes("not_enough_hours")) {
    let description = "Your sleep challenges might indicate an imbalance that affects your digestive rhythm. In Ayurveda, we see sleep as deeply connected to your nervous system and gut health.";
    let recommendation = "Create a calming bedtime routine with warm herbal tea (chamomile or tulsi) 30 minutes before sleep.";
    
    if (doshaProfile.primary === 'vata') {
      recommendation = "Your constitution benefits from consistent bedtime routines. Try warm sesame oil foot massage and avoid screens after sunset.";
    } else if (doshaProfile.primary === 'pitta') {
      recommendation = "Cool down with coconut oil on your temples and avoid stimulating activities before bed. Keep your room cool.";
    } else if (doshaProfile.primary === 'kapha') {
      recommendation = "Light evening activities and avoiding heavy meals 3 hours before sleep will help. Try ginger tea before bed.";
    }
    
    const sleepInsight = await storage.createInsight({
      userId,
      title: "Ayurvedic Sleep Insight",
      description,
      insightType: "sleep",
      recommendation
    });
    insights.push(sleepInsight);
  }

  // Digestive Fire (Agni) insight
  const digestiveFire = responses.digestiveFire || [];
  const eliminationPatterns = responses.eliminationPatterns || [];
  
  if (digestiveFire.includes("weak_appetite") || eliminationPatterns.includes("constipated") || eliminationPatterns.includes("irregular_timing")) {
    const agniInsight = await storage.createInsight({
      userId,
      title: "Your Digestive Fire (Agni)",
      description: "Your responses suggest your digestive fire could use some gentle strengthening. In Ayurveda, strong agni is the foundation of good health and vitality.",
      insightType: "digestion",
      recommendation: "Start meals with a small piece of fresh ginger with a pinch of rock salt 15 minutes before eating to kindle your digestive fire."
    });
    insights.push(agniInsight);
  }

  // Constitution-based insight
  const bodyConstitution = responses.bodyConstitution || [];
  const foodReactions = responses.foodReactions || [];
  
  if (bodyConstitution.length > 0) {
    let title = "Your Natural Constitution";
    let description = "";
    let recommendation = "";
    
    if (doshaProfile.primary === 'vata') {
      description = "Based on your responses, you show Vata qualities - likely creative, energetic, but sensitive to cold and changes. Your nervous system needs grounding.";
      recommendation = "Focus on warm, moist, grounding foods. Establish regular meal times and favor cooked foods over raw.";
    } else if (doshaProfile.primary === 'pitta') {
      description = "You show Pitta characteristics - likely goal-oriented with good metabolism but sensitive to heat and intensity. Your system needs cooling.";
      recommendation = "Choose cooling, sweet foods and avoid excessive spicy or sour foods. Eat your largest meal at midday when digestion is strongest.";
    } else if (doshaProfile.primary === 'kapha') {
      description = "Your responses suggest Kapha qualities - steady, strong constitution but may tend toward heaviness. Your system benefits from stimulation.";
      recommendation = "Favor light, warm, spiced foods. Include more bitter and pungent tastes. Exercise regularly to maintain vitality.";
    }
    
    const constitutionInsight = await storage.createInsight({
      userId,
      title,
      description,
      insightType: "constitution",
      recommendation
    });
    insights.push(constitutionInsight);
  }

  // Personalized dietary insight based on restrictions and reactions
  const dietaryRestrictions = responses.dietaryRestrictions || [];
  if (dietaryRestrictions.length > 0 && !dietaryRestrictions.includes("no_restrictions")) {
    let description = "I've noted your dietary preferences and restrictions. Ayurveda teaches that the best diet is one that's both suitable for your constitution and honors your body's current needs.";
    let recommendation = "We'll focus on foods that support your digestion within your dietary guidelines.";
    
    if (dietaryRestrictions.includes("vegetarian") || dietaryRestrictions.includes("vegan")) {
      recommendation = "Plant-based eating aligns beautifully with Ayurvedic principles. Focus on combining foods for complete proteins and include warming spices to aid digestion.";
    }
    
    if (dietaryRestrictions.includes("gluten_free") || dietaryRestrictions.includes("dairy_free")) {
      recommendation = "Your sensitivities suggest your system may benefit from easier-to-digest alternatives. Try ancient grains like quinoa and millet, and plant-based milks with warming spices.";
    }
    
    const dietaryInsight = await storage.createInsight({
      userId,
      title: "Personalized Dietary Guidance",
      description,
      insightType: "dietary",
      recommendation
    });
    insights.push(dietaryInsight);
  }

  return insights;
}

// Helper function to determine dosha profile
function determineDoshaProfile(responses: any) {
  let vataScore = 0;
  let pittaScore = 0;
  let kaphaScore = 0;
  
  const bodyConstitution = responses.bodyConstitution || [];
  const digestiveFire = responses.digestiveFire || [];
  const sleepQuality = responses.sleepQuality || [];
  const energyLevel = responses.energyLevel || [];
  const eliminationPatterns = responses.eliminationPatterns || [];
  
  // Vata indicators
  if (bodyConstitution.includes("cold_sensitive")) vataScore += 2;
  if (bodyConstitution.includes("slender_build")) vataScore += 2;
  if (bodyConstitution.includes("high_energy")) vataScore += 1;
  if (digestiveFire.includes("variable_appetite")) vataScore += 2;
  if (sleepQuality.includes("trouble_falling_asleep")) vataScore += 1;
  if (eliminationPatterns.includes("constipated")) vataScore += 2;
  if (energyLevel.includes("afternoon_crashes")) vataScore += 1;
  
  // Pitta indicators
  if (bodyConstitution.includes("heat_sensitive")) pittaScore += 2;
  if (bodyConstitution.includes("athletic_build")) pittaScore += 2;
  if (digestiveFire.includes("strong_appetite")) pittaScore += 2;
  if (digestiveFire.includes("intense_hunger")) pittaScore += 2;
  if (eliminationPatterns.includes("regular_daily")) pittaScore += 1;
  if (eliminationPatterns.includes("loose_stools")) pittaScore += 1;
  
  // Kapha indicators
  if (bodyConstitution.includes("solid_build")) kaphaScore += 2;
  if (bodyConstitution.includes("calm_nature")) kaphaScore += 2;
  if (digestiveFire.includes("weak_appetite")) kaphaScore += 1;
  if (digestiveFire.includes("can_skip_meals")) kaphaScore += 2;
  if (sleepQuality.includes("feel_rested")) kaphaScore += 1;
  if (eliminationPatterns.includes("irregular_timing")) kaphaScore += 1;
  
  // Determine primary dosha
  let primary = 'vata';
  if (pittaScore > vataScore && pittaScore > kaphaScore) {
    primary = 'pitta';
  } else if (kaphaScore > vataScore && kaphaScore > pittaScore) {
    primary = 'kapha';
  }
  
  return {
    primary,
    scores: { vata: vataScore, pitta: pittaScore, kapha: kaphaScore }
  };
}

// Generate Ayurvedic daily habit recommendation
async function generateRecommendedHabit(userId: string, responses: any) {
  const doshaProfile = determineDoshaProfile(responses);
  const digestiveFire = responses.digestiveFire || [];
  const eliminationPatterns = responses.eliminationPatterns || [];
  const bodyConstitution = responses.bodyConstitution || [];
  const sleepIssues = responses.sleepQuality || [];
  
  let habitType = "morning_hydration";
  let title = "Ayurvedic Morning Ritual";
  let description = "Start each day with warm water and lemon to kindle your digestive fire";

  // Prioritize based on most pressing need
  if (eliminationPatterns.includes("constipated") || eliminationPatterns.includes("irregular_timing")) {
    habitType = "digestive_support";
    title = "Daily Digestive Support";
    if (doshaProfile.primary === 'vata') {
      description = "Drink warm water with a pinch of rock salt and lemon first thing in the morning, followed by gentle abdominal massage";
    } else if (doshaProfile.primary === 'pitta') {
      description = "Start with room temperature water and fresh lime, followed by 5 minutes of gentle breathing";
    } else {
      description = "Begin with warm ginger water and light movement to stimulate digestion";
    }
  } else if (digestiveFire.includes("weak_appetite") || digestiveFire.includes("variable_appetite")) {
    habitType = "agni_kindling";
    title = "Kindle Your Digestive Fire";
    description = "Eat a small piece of fresh ginger with rock salt 15 minutes before your main meal";
  } else if (sleepIssues.includes("trouble_falling_asleep") || sleepIssues.includes("frequent_waking")) {
    habitType = "evening_routine";
    title = "Ayurvedic Evening Ritual";
    if (doshaProfile.primary === 'vata') {
      description = "Self-massage your feet with warm sesame oil before bed to calm the nervous system";
    } else if (doshaProfile.primary === 'pitta') {
      description = "Apply cooling coconut oil to your temples and practice gentle breathing for 10 minutes";
    } else {
      description = "Drink warm turmeric milk and practice gratitude journaling before sleep";
    }
  } else if (bodyConstitution.includes("cold_sensitive") || doshaProfile.primary === 'vata') {
    habitType = "warming_practice";
    title = "Daily Warming Practice";
    description = "Start each day with 5 minutes of gentle movement and warm spiced tea (ginger, cinnamon, cardamom)";
  } else if (bodyConstitution.includes("heat_sensitive") || doshaProfile.primary === 'pitta') {
    habitType = "cooling_practice";
    title = "Daily Cooling Practice";
    description = "Practice 5 minutes of deep breathing and sip room temperature water with mint throughout the day";
  } else if (doshaProfile.primary === 'kapha') {
    habitType = "energizing_practice";
    title = "Daily Energizing Practice";
    description = "Begin each day with 10 minutes of invigorating movement and warm water with honey and lemon";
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
