import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getSession, isAuthenticated, loginUser } from "./auth";
import { 
  insertIntakeResponseSchema, 
  insertDailyLogSchema,
  insertUserSchema,
  insertUserHabitSchema,
  insertInsightSchema,
  insertGroupSchema,
  insertGroupMemberSchema,
  insertChallengeSchema,
  insertChallengeParticipantSchema,
  insertBadgeSchema,
  insertUserBadgeSchema,
  insertCommunityPostSchema,
  insertPostReactionSchema
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Session middleware
  app.use(getSession());

  // Auth routes
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password, assessmentUserId } = req.body;
      const result = await loginUser(email, password, assessmentUserId);
      
      if (result.success && result.user) {
        (req.session as any).userId = result.user.id;
        res.json(result.user);
      } else {
        res.status(401).json({ message: result.message || "Login failed" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session?.destroy((err) => {
      if (err) {
        console.error("Logout error:", err);
        res.status(500).json({ message: "Failed to logout" });
      } else {
        res.clearCookie('connect.sid');
        res.json({ message: "Logged out successfully" });
      }
    });
  });

  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const user = await storage.getUser(userId);
      if (user) {
        res.json(user);
      } else {
        res.status(404).json({ message: "User not found" });
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  
  // Intake form submission
  app.post("/api/intake", async (req, res) => {
    try {
      const validatedData = insertIntakeResponseSchema.parse(req.body);
      
      // Generate a temporary user ID for non-authenticated submissions
      const tempUserId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Store intake response with temporary userId
      const response = await storage.createIntakeResponse({
        ...validatedData,
        userId: tempUserId,
        email: validatedData.email || `temp_${tempUserId}@example.com` // Provide temp email if none given
      });

      // Generate insights based on responses
      const insights = await generateInsights(tempUserId, validatedData);
      
      // Generate recommended habit
      const habit = await generateRecommendedHabit(tempUserId, validatedData);

      res.json({ 
        success: true, 
        userId: tempUserId,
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

  // Get habit recommendations based on assessment
  app.get("/api/habit-recommendations", async (req, res) => {
    try {
      const { assessmentUserId } = req.query;
      
      if (!assessmentUserId) {
        return res.status(400).json({ error: "Assessment user ID required" });
      }

      // Get the intake response for this assessment user
      const intakeResponse = await storage.getIntakeResponseByUserId(assessmentUserId as string);
      if (!intakeResponse) {
        return res.status(404).json({ error: "Assessment data not found" });
      }

      // Generate habit recommendations based on the assessment data
      const recommendations = await generateHabitRecommendations(assessmentUserId as string, intakeResponse);
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching habit recommendations:", error);
      res.status(500).json({ error: "Failed to fetch habit recommendations" });
    }
  });

  // Transfer assessment data to authenticated user
  app.post("/api/transfer-assessment", isAuthenticated, async (req, res) => {
    try {
      const { assessmentUserId } = req.body;
      const userId = (req.user as any)?.claims?.sub;
      
      if (!assessmentUserId || !userId) {
        return res.status(400).json({ error: "Missing required parameters" });
      }

      // Get assessment data
      const intakeResponse = await storage.getIntakeResponseByUserId(assessmentUserId);
      const insights = await storage.getInsightsByUserId(assessmentUserId);
      const habits = await storage.getUserHabitsByUserId(assessmentUserId);

      if (!intakeResponse) {
        return res.status(404).json({ error: "Assessment data not found" });
      }

      // Transfer data to authenticated user
      await storage.createIntakeResponse({
        userId: userId,
        email: intakeResponse.email,
        sleepQuality: intakeResponse.sleepQuality,
        energyLevel: intakeResponse.energyLevel,
        digestionHealth: intakeResponse.digestionHealth,
        eatingHabits: intakeResponse.eatingHabits,
        bodyConstitution: intakeResponse.bodyConstitution,
        digestiveFire: intakeResponse.digestiveFire,
        eliminationPatterns: intakeResponse.eliminationPatterns,
        foodReactions: intakeResponse.foodReactions,
        dietaryRestrictions: intakeResponse.dietaryRestrictions
      });

      // Transfer insights
      for (const insight of insights) {
        await storage.createInsight({
          userId: userId,
          title: insight.title,
          description: insight.description,
          insightType: insight.insightType,
          recommendation: insight.recommendation
        });
      }

      // Transfer habits  
      for (const habit of habits) {
        await storage.createUserHabit({
          userId: userId,
          habitType: habit.habitType,
          title: habit.title,
          description: habit.description,
          isActive: habit.isActive
        });
      }

      res.json({ success: true, message: "Assessment data transferred successfully" });
    } catch (error) {
      console.error("Error transferring assessment data:", error);
      res.status(500).json({ error: "Failed to transfer assessment data" });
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

  // Get habit recommendations for user (requires assessment userId in query)
  app.get("/api/habit-recommendations", async (req, res) => {
    try {
      const { assessmentUserId } = req.query;
      
      if (!assessmentUserId) {
        return res.status(400).json({ error: "Assessment user ID required" });
      }

      // Get assessment data to generate recommendations
      const intakeResponses = await storage.getIntakeResponsesByUserId(assessmentUserId as string);
      
      if (!intakeResponses || intakeResponses.length === 0) {
        return res.status(404).json({ error: "Assessment data not found" });
      }

      const intakeResponse = intakeResponses[0]; // Use the first response
      const recommendations = await generateHabitRecommendations(assessmentUserId as string, intakeResponse);
      res.json(recommendations);
    } catch (error) {
      console.error("Get habit recommendations error:", error);
      res.status(500).json({ error: "Failed to generate habit recommendations" });
    }
  });

  // Add selected habit to user's tracking list (requires authentication)
  app.post("/api/habits/add", async (req, res) => {
    try {
      // Check authentication
      if (!req.session || !(req.session as any).userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      const userId = (req.session as any).userId;
      const { habitType, title, description } = req.body;

      const habit = await storage.createUserHabit({
        userId,
        habitType,
        title,
        description,
        isActive: true
      });

      res.json(habit);
    } catch (error) {
      console.error("Add habit error:", error);
      res.status(500).json({ error: "Failed to add habit" });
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

  // === COMMUNITY FEATURES ROUTES ===

  // User Profile Management
  app.get("/api/users/:userId/profile", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({ error: "Failed to retrieve profile" });
    }
  });

  app.patch("/api/users/:userId/profile", async (req, res) => {
    try {
      const { userId } = req.params;
      const validatedData = insertUserSchema.partial().parse(req.body);
      const updatedUser = await storage.updateUser(userId, validatedData);
      
      if (!updatedUser) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json(updatedUser);
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(400).json({ error: "Invalid profile data" });
    }
  });

  // Groups Management
  app.get("/api/groups", async (req, res) => {
    try {
      const groups = await storage.getAllGroups();
      res.json(groups);
    } catch (error) {
      console.error("Get groups error:", error);
      res.status(500).json({ error: "Failed to retrieve groups" });
    }
  });

  app.post("/api/groups", async (req, res) => {
    try {
      const validatedData = insertGroupSchema.parse(req.body);
      const group = await storage.createGroup(validatedData);
      
      // Auto-add creator as admin
      if (validatedData.creatorId) {
        await storage.addGroupMember({
          groupId: group.id,
          userId: validatedData.creatorId,
          role: "creator"
        });
      }
      
      res.json(group);
    } catch (error) {
      console.error("Create group error:", error);
      res.status(400).json({ error: "Invalid group data" });
    }
  });

  app.get("/api/groups/:groupId", async (req, res) => {
    try {
      const { groupId } = req.params;
      const group = await storage.getGroup(groupId);
      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }
      res.json(group);
    } catch (error) {
      console.error("Get group error:", error);
      res.status(500).json({ error: "Failed to retrieve group" });
    }
  });

  app.post("/api/groups/:groupId/join", async (req, res) => {
    try {
      const { groupId } = req.params;
      const { userId } = req.body;
      
      const member = await storage.addGroupMember({
        groupId,
        userId,
        role: "member"
      });
      
      res.json(member);
    } catch (error) {
      console.error("Join group error:", error);
      res.status(400).json({ error: "Failed to join group" });
    }
  });

  app.delete("/api/groups/:groupId/members/:userId", async (req, res) => {
    try {
      const { groupId, userId } = req.params;
      const success = await storage.removeGroupMember(groupId, userId);
      
      if (!success) {
        return res.status(404).json({ error: "Membership not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Leave group error:", error);
      res.status(500).json({ error: "Failed to leave group" });
    }
  });

  app.get("/api/users/:userId/groups", async (req, res) => {
    try {
      const { userId } = req.params;
      const groups = await storage.getUserGroups(userId);
      res.json(groups);
    } catch (error) {
      console.error("Get user groups error:", error);
      res.status(500).json({ error: "Failed to retrieve user groups" });
    }
  });

  // Challenges Management
  app.get("/api/challenges", async (req, res) => {
    try {
      const challenges = await storage.getActiveChallenges();
      res.json(challenges);
    } catch (error) {
      console.error("Get challenges error:", error);
      res.status(500).json({ error: "Failed to retrieve challenges" });
    }
  });

  app.post("/api/challenges", async (req, res) => {
    try {
      const validatedData = insertChallengeSchema.parse(req.body);
      const challenge = await storage.createChallenge(validatedData);
      res.json(challenge);
    } catch (error) {
      console.error("Create challenge error:", error);
      res.status(400).json({ error: "Invalid challenge data" });
    }
  });

  app.get("/api/challenges/:challengeId", async (req, res) => {
    try {
      const { challengeId } = req.params;
      const challenge = await storage.getChallenge(challengeId);
      if (!challenge) {
        return res.status(404).json({ error: "Challenge not found" });
      }
      res.json(challenge);
    } catch (error) {
      console.error("Get challenge error:", error);
      res.status(500).json({ error: "Failed to retrieve challenge" });
    }
  });

  app.post("/api/challenges/:challengeId/join", async (req, res) => {
    try {
      const { challengeId } = req.params;
      const { userId } = req.body;
      
      const participant = await storage.joinChallenge({
        challengeId,
        userId,
        progress: 0,
        isCompleted: false
      });
      
      res.json(participant);
    } catch (error) {
      console.error("Join challenge error:", error);
      res.status(400).json({ error: "Failed to join challenge" });
    }
  });

  app.patch("/api/challenges/:challengeId/progress", async (req, res) => {
    try {
      const { challengeId } = req.params;
      const { userId, progress } = req.body;
      
      const updatedParticipant = await storage.updateChallengeProgress(challengeId, userId, progress);
      
      if (!updatedParticipant) {
        return res.status(404).json({ error: "Participation not found" });
      }
      
      // Check for badge awards on completion
      if (updatedParticipant.isCompleted) {
        await awardCompletionBadges(userId, challengeId);
      }
      
      res.json(updatedParticipant);
    } catch (error) {
      console.error("Update progress error:", error);
      res.status(400).json({ error: "Failed to update progress" });
    }
  });

  app.get("/api/users/:userId/challenges", async (req, res) => {
    try {
      const { userId } = req.params;
      const challenges = await storage.getUserChallenges(userId);
      res.json(challenges);
    } catch (error) {
      console.error("Get user challenges error:", error);
      res.status(500).json({ error: "Failed to retrieve user challenges" });
    }
  });

  // Badges and Gamification
  app.get("/api/badges", async (req, res) => {
    try {
      const badges = await storage.getAllBadges();
      res.json(badges);
    } catch (error) {
      console.error("Get badges error:", error);
      res.status(500).json({ error: "Failed to retrieve badges" });
    }
  });

  app.get("/api/users/:userId/badges", async (req, res) => {
    try {
      const { userId } = req.params;
      const badges = await storage.getUserBadges(userId);
      res.json(badges);
    } catch (error) {
      console.error("Get user badges error:", error);
      res.status(500).json({ error: "Failed to retrieve user badges" });
    }
  });

  // Community Posts and Feed
  app.post("/api/posts", async (req, res) => {
    try {
      const validatedData = insertCommunityPostSchema.parse(req.body);
      const post = await storage.createPost(validatedData);
      res.json(post);
    } catch (error) {
      console.error("Create post error:", error);
      res.status(400).json({ error: "Invalid post data" });
    }
  });

  // Community Posts endpoints (alternative path)
  app.post("/api/community/posts", async (req, res) => {
    try {
      const postData = {
        userId: req.body.userId,
        type: req.body.postType || 'general',
        content: req.body.content,
        visibility: req.body.privacyLevel || 'public',
        metadata: JSON.stringify({})
      };
      const post = await storage.createPost(postData);
      res.json(post);
    } catch (error) {
      console.error("Create community post error:", error);
      res.status(400).json({ error: "Invalid post data" });
    }
  });

  app.get("/api/community/posts", async (req, res) => {
    try {
      const posts = await storage.getAllPosts();
      res.json(posts);
    } catch (error) {
      console.error("Get community posts error:", error);
      res.status(500).json({ error: "Failed to retrieve posts" });
    }
  });

  app.get("/api/users/:userId/feed", async (req, res) => {
    try {
      const { userId } = req.params;
      const posts = await storage.getFeedPosts(userId);
      res.json(posts);
    } catch (error) {
      console.error("Get feed error:", error);
      res.status(500).json({ error: "Failed to retrieve feed" });
    }
  });

  app.get("/api/groups/:groupId/posts", async (req, res) => {
    try {
      const { groupId } = req.params;
      const posts = await storage.getGroupPosts(groupId);
      res.json(posts);
    } catch (error) {
      console.error("Get group posts error:", error);
      res.status(500).json({ error: "Failed to retrieve group posts" });
    }
  });

  app.post("/api/posts/:postId/reactions", async (req, res) => {
    try {
      const { postId } = req.params;
      const { userId, reaction } = req.body;
      
      const postReaction = await storage.addReaction({
        postId,
        userId,
        reaction
      });
      
      res.json(postReaction);
    } catch (error) {
      console.error("Add reaction error:", error);
      res.status(400).json({ error: "Failed to add reaction" });
    }
  });

  app.post("/api/community/posts/:postId/react", async (req, res) => {
    try {
      const { postId } = req.params;
      const { userId, reaction } = req.body;
      
      const postReaction = await storage.addReaction({
        postId,
        userId,
        reaction
      });
      
      res.json(postReaction);
    } catch (error) {
      console.error("Add community reaction error:", error);
      res.status(400).json({ error: "Failed to add reaction" });
    }
  });

  app.delete("/api/posts/:postId/reactions/:userId", async (req, res) => {
    try {
      const { postId, userId } = req.params;
      const success = await storage.removeReaction(postId, userId);
      
      if (!success) {
        return res.status(404).json({ error: "Reaction not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Remove reaction error:", error);
      res.status(500).json({ error: "Failed to remove reaction" });
    }
  });

  // Enhanced daily logging with community features
  app.patch("/api/logs/:logId/share", async (req, res) => {
    try {
      const { logId } = req.params;
      const { shareLevel, notes, photo } = req.body;
      
      const updatedLog = await storage.updateDailyLog(logId, {
        shareLevel,
        notes,
        photo
      });
      
      if (!updatedLog) {
        return res.status(404).json({ error: "Log not found" });
      }
      
      // Create community post if sharing
      if (shareLevel !== "private") {
        await storage.createPost({
          userId: updatedLog.userId!,
          type: "checkin",
          content: notes || "Daily check-in completed!",
          photo,
          visibility: shareLevel,
          metadata: JSON.stringify({ logId, date: updatedLog.date })
        });
      }
      
      res.json(updatedLog);
    } catch (error) {
      console.error("Share log error:", error);
      res.status(400).json({ error: "Failed to share log" });
    }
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

// Generate multiple habit recommendations for user selection
async function generateHabitRecommendations(userId: string, responses: any) {
  const doshaProfile = determineDoshaProfile(responses);
  const digestiveFire = responses.digestiveFire || [];
  const eliminationPatterns = responses.eliminationPatterns || [];
  const bodyConstitution = responses.bodyConstitution || [];
  const sleepIssues = responses.sleepQuality || [];
  const energyLevel = responses.energyLevel || [];
  const eatingHabits = responses.eatingHabits || [];
  const foodReactions = responses.foodReactions || [];
  
  const recommendations = [];

  // === FOUNDATIONAL DAILY PRACTICES ===
  
  // Morning practices based on dosha
  if (doshaProfile.primary === 'vata') {
    recommendations.push({
      habitType: "morning_grounding",
      title: "Vata Morning Grounding",
      description: "Start with 5 minutes of gentle stretching, warm sesame oil on your temples, and warm water with ginger",
      priority: 5,
      icon: "🌅"
    });
  } else if (doshaProfile.primary === 'pitta') {
    recommendations.push({
      habitType: "morning_cooling",
      title: "Pitta Morning Cooling",
      description: "Begin with 5 minutes of calming breathwork, coconut water, and gentle forward bends",
      priority: 5,
      icon: "🌊"
    });
  } else {
    recommendations.push({
      habitType: "morning_energizing",
      title: "Kapha Morning Activation",
      description: "Start with 10 minutes of vigorous movement, dry brushing, and warm ginger-honey water",
      priority: 5,
      icon: "☀️"
    });
  }

  // === DIGESTIVE HEALTH PRACTICES ===
  
  // Advanced digestive support
  if (eliminationPatterns.includes("constipated") || eliminationPatterns.includes("irregular_timing")) {
    recommendations.push({
      habitType: "digestive_massage",
      title: "Abhyanga Digestive Ritual",
      description: "Daily clockwise abdominal massage with warm sesame oil for 5 minutes, followed by warm water with rock salt",
      priority: 6,
      icon: "🌀"
    });
  }
  
  if (digestiveFire.includes("weak_appetite") || digestiveFire.includes("bloated_after_meals")) {
    recommendations.push({
      habitType: "agni_strengthening",
      title: "Sacred Fire Building",
      description: "Drink CCF tea (cumin, coriander, fennel) 30 minutes before meals and practice gratitude before eating",
      priority: 5,
      icon: "🔥"
    });
  }
  
  // Meal timing optimization
  if (eatingHabits.includes("irregular_meal_times") || eatingHabits.includes("skipping_meals")) {
    recommendations.push({
      habitType: "meal_timing",
      title: "Circadian Eating Rhythm",
      description: "Eat your largest meal between 12-2pm when digestive fire is strongest, lighter dinner before 7pm",
      priority: 4,
      icon: "⏰"
    });
  }

  // === STRESS & EMOTIONAL WELLNESS ===
  
  if (energyLevel.includes("afternoon_crashes") || energyLevel.includes("always_tired")) {
    recommendations.push({
      habitType: "energy_restoration",
      title: "Midday Reset Ritual",
      description: "Take 3 deep breaths before meals, practice 2 minutes of alternate nostril breathing at 3pm",
      priority: 4,
      icon: "🫁"
    });
  }
  
  // Stress management based on dosha
  if (doshaProfile.primary === 'vata') {
    recommendations.push({
      habitType: "nervous_system_support",
      title: "Vata Nervous System Nourishment",
      description: "End each day with warm almond milk, gentle yoga, and 10 minutes of restorative music",
      priority: 4,
      icon: "🎵"
    });
  } else if (doshaProfile.primary === 'pitta') {
    recommendations.push({
      habitType: "emotional_cooling",
      title: "Pitta Emotional Balance",
      description: "Practice moon salutations at sunset, drink rose water, and journal for 5 minutes before bed",
      priority: 4,
      icon: "🌹"
    });
  }

  // === SEASONAL & ENVIRONMENTAL PRACTICES ===
  
  const currentMonth = new Date().getMonth();
  const isWinter = currentMonth >= 11 || currentMonth <= 2;
  const isSummer = currentMonth >= 5 && currentMonth <= 8;
  
  if (isWinter || bodyConstitution.includes("cold_sensitive")) {
    recommendations.push({
      habitType: "seasonal_warming",
      title: "Winter Warming Rituals",
      description: "Daily warm oil self-massage, golden milk with turmeric before bed, and warming spices with meals",
      priority: 3,
      icon: "🧡"
    });
  } else if (isSummer || bodyConstitution.includes("heat_sensitive")) {
    recommendations.push({
      habitType: "seasonal_cooling",
      title: "Summer Cooling Practices",
      description: "Coconut water in the morning, cooling pranayama, and avoiding spicy foods during hot days",
      priority: 3,
      icon: "🥥"
    });
  }

  // === ADVANCED WELLNESS PRACTICES ===
  
  // Detox support
  if (foodReactions.includes("bloating") || digestiveFire.includes("heavy_after_meals")) {
    recommendations.push({
      habitType: "gentle_detox",
      title: "Daily Detox Support",
      description: "Start with warm lemon water, include bitter greens daily, and practice dry brushing before shower",
      priority: 3,
      icon: "🍃"
    });
  }
  
  // Sleep optimization
  if (sleepIssues.includes("trouble_falling_asleep") || sleepIssues.includes("frequent_waking")) {
    recommendations.push({
      habitType: "sleep_sanctuary",
      title: "Sacred Sleep Preparation",
      description: "Create a phone-free bedroom, practice legs-up-the-wall pose, and apply lavender oil to temples",
      priority: 5,
      icon: "🌙"
    });
  }
  
  // Movement based on constitution
  if (doshaProfile.primary === 'vata') {
    recommendations.push({
      habitType: "gentle_movement",
      title: "Vata Stability Practice",
      description: "20 minutes of gentle yoga, walking meditation, or tai chi focusing on grounding and stability",
      priority: 3,
      icon: "🧘‍♀️"
    });
  } else if (doshaProfile.primary === 'pitta') {
    recommendations.push({
      habitType: "moderate_movement",
      title: "Pitta Balance Practice",
      description: "Swimming, cycling, or moderate strength training avoiding overheating and competition",
      priority: 3,
      icon: "🚴‍♀️"
    });
  } else {
    recommendations.push({
      habitType: "vigorous_movement",
      title: "Kapha Activation Practice",
      description: "High-intensity interval training, hot yoga, or dance for 30-45 minutes to stimulate circulation",
      priority: 3,
      icon: "💃"
    });
  }
  
  // Mindfulness and spiritual practices
  recommendations.push({
    habitType: "mindful_presence",
    title: "Daily Mindfulness Anchor",
    description: "Choose one daily activity (brushing teeth, washing dishes) to do with complete presence and gratitude",
    priority: 2,
    icon: "🙏"
  });
  
  // Community and connection
  recommendations.push({
    habitType: "heart_connection",
    title: "Heart-Centered Connection",
    description: "Send one loving message daily, practice eye contact during conversations, or help someone in need",
    priority: 2,
    icon: "💚"
  });

  // Nature connection
  recommendations.push({
    habitType: "nature_bonding",
    title: "Earth Connection Practice",
    description: "Spend 10 minutes daily in nature, practice earthing (bare feet on ground), or tend to plants",
    priority: 2,
    icon: "🌱"
  });

  // Sort by priority (highest first) and return top 6 for more variety
  return recommendations.sort((a, b) => b.priority - a.priority).slice(0, 6);
}

// Helper function to award badges on challenge completion
async function awardCompletionBadges(userId: string, challengeId: string) {
  const challenge = await storage.getChallenge(challengeId);
  if (!challenge) return;

  // Award challenge completion badge
  const challengeBadge = await storage.createBadge({
    name: `${challenge.title} Champion`,
    description: `Completed the ${challenge.title} challenge`,
    icon: "🏆",
    type: "challenge",
    requirement: 1,
    xpValue: challenge.xpReward || 50,
    rarity: "rare"
  });

  await storage.awardBadge({
    userId,
    badgeId: challengeBadge.id
  });

  // Award XP to user
  const user = await storage.getUser(userId);
  if (user) {
    await storage.updateUser(userId, {
      totalXP: (user.totalXP || 0) + (challenge.xpReward || 50)
    });
  }
}

// Initialize default challenges and badges on startup
async function initializeDefaultContent() {
  // Create default challenges
  const defaultChallenges = [
    {
      title: "10-Day Fiber Fix",
      description: "Include fiber-rich foods in every meal for 10 days",
      type: "fiber_fix",
      duration: 10,
      xpReward: 100,
      isGlobal: true
    },
    {
      title: "Hydration Hero",
      description: "Drink 8 glasses of water daily for 7 days",
      type: "hydration_boost",
      duration: 7,
      xpReward: 75,
      isGlobal: true
    },
    {
      title: "Sleep Sync",
      description: "Maintain consistent sleep schedule for 14 days",
      type: "sleep_routine",
      duration: 14,
      xpReward: 150,
      isGlobal: true
    }
  ];

  for (const challenge of defaultChallenges) {
    await storage.createChallenge(challenge);
  }

  // Create default badges
  const defaultBadges = [
    {
      name: "First Steps",
      description: "Completed your first daily check-in",
      icon: "👶",
      type: "milestone",
      requirement: 1,
      xpValue: 10,
      rarity: "common"
    },
    {
      name: "Week Warrior",
      description: "Maintained a 7-day streak",
      icon: "🔥",
      type: "streak",
      requirement: 7,
      xpValue: 50,
      rarity: "rare"
    },
    {
      name: "Community Builder",
      description: "Joined your first group",
      icon: "🤝",
      type: "milestone",
      requirement: 1,
      xpValue: 25,
      rarity: "common"
    }
  ];

  for (const badge of defaultBadges) {
    await storage.createBadge(badge);
  }
}

// Initialize content on startup
initializeDefaultContent().catch(console.error);
