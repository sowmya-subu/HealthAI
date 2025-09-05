import { Request, Response, NextFunction } from "express";
import session from "express-session";
import { storage } from "./storage";

// Session configuration
export function getSession() {
  return session({
    secret: process.env.SESSION_SECRET || 'fallback-secret-key-for-dev',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false, // Set to true in production with HTTPS
      maxAge: 7 * 24 * 60 * 60 * 1000, // 1 week
    },
  });
}

// Simple authentication middleware
export const isAuthenticated = (req: Request, res: Response, next: NextFunction) => {
  if (req.session && (req.session as any).userId) {
    return next();
  }
  return res.status(401).json({ message: "Unauthorized" });
};

// Login function
export async function loginUser(email: string, password: string, assessmentUserId?: string): Promise<{ success: boolean; user?: any; message?: string }> {
  if (!email || !password) {
    return { success: false, message: "Email and password are required" };
  }

  // Check if user exists
  let user = await storage.getUserByEmail(email);
  let isNewUser = false;
  
  if (!user) {
    // Create new user with this email/password combination
    try {
      user = await storage.createUser({
        email,
        password,
        firstName: email.split('@')[0], // Use email prefix as first name
      });
      isNewUser = true;
    } catch (error) {
      return { success: false, message: "Failed to create user account" };
    }
  } else if (user.password !== password) {
    return { success: false, message: "Invalid email or password" };
  }

  // If this is a new user and we have an assessment userId, transfer the data
  if (isNewUser && assessmentUserId && user) {
    try {
      await transferAssessmentData(assessmentUserId, user.id);
    } catch (error) {
      console.error("Failed to transfer assessment data:", error);
      // Don't fail login if transfer fails, but log it
    }
  }

  return { success: true, user: { ...user, isNewUser, hasAssessmentData: !!assessmentUserId } };
}

// Transfer insights and habits from assessment userId to authenticated user
async function transferAssessmentData(fromUserId: string, toUserId: string): Promise<void> {
  // Get assessment data
  const intakeResponse = await storage.getIntakeResponseByUserId(fromUserId);
  const insights = await storage.getInsightsByUserId(fromUserId);
  const habits = await storage.getUserHabitsByUserId(fromUserId);

  if (intakeResponse) {
    // Transfer intake response
    await storage.createIntakeResponse({
      userId: toUserId,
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
  }

  // Transfer insights
  for (const insight of insights) {
    await storage.createInsight({
      userId: toUserId,
      title: insight.title,
      description: insight.description,
      insightType: insight.insightType,
      recommendation: insight.recommendation
    });
  }

  // Transfer habits
  for (const habit of habits) {
    await storage.createUserHabit({
      userId: toUserId,
      habitType: habit.habitType,
      title: habit.title,
      description: habit.description,
      isActive: habit.isActive
    });
  }

  // Clean up old data (optional - could keep for debugging)
  // Note: We don't have delete methods in storage yet, so skip for now
}