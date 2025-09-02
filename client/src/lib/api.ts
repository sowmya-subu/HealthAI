import { apiRequest } from "./queryClient";

export const api = {
  // Submit intake form
  submitIntake: async (data: any) => {
    const response = await apiRequest("POST", "/api/intake", data);
    return response.json();
  },

  // Get user insights
  getInsights: async (userId: string) => {
    const response = await apiRequest("GET", `/api/insights/${userId}`);
    return response.json();
  },

  // Submit daily log
  submitDailyLog: async (data: any) => {
    const response = await apiRequest("POST", "/api/log", data);
    return response.json();
  },

  // Get daily logs
  getDailyLogs: async (userId: string) => {
    const response = await apiRequest("GET", `/api/logs/${userId}`);
    return response.json();
  },

  // Get user habits
  getUserHabits: async (userId: string) => {
    const response = await apiRequest("GET", `/api/habits/${userId}`);
    return response.json();
  },

  // Complete habit
  completeHabit: async (habitId: string, userId: string, date: string) => {
    const response = await apiRequest("POST", `/api/habits/${habitId}/complete`, {
      userId,
      date
    });
    return response.json();
  },

  // Analyze plate image (placeholder)
  analyzePlate: async (imageData: FormData) => {
    const response = await apiRequest("POST", "/api/analyze-plate", imageData);
    return response.json();
  }
};
