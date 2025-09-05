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
export async function loginUser(email: string, password: string): Promise<{ success: boolean; user?: any; message?: string }> {
  if (!email || !password) {
    return { success: false, message: "Email and password are required" };
  }

  // Check if user exists
  let user = await storage.getUserByEmail(email);
  
  if (!user) {
    // Create new user with this email/password combination
    try {
      user = await storage.createUser({
        email,
        password,
        firstName: email.split('@')[0], // Use email prefix as first name
      });
    } catch (error) {
      return { success: false, message: "Failed to create user account" };
    }
  } else if (user.password !== password) {
    return { success: false, message: "Invalid email or password" };
  }

  return { success: true, user };
}