import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { 
  Calendar, 
  Droplets, 
  Moon, 
  Heart, 
  TrendingUp,
  Plus,
  CheckCircle,
  Target,
  Users,
  Sparkles,
  Settings
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface DailyLog {
  id: string;
  date: string;
  waterIntake: number;
  mood: string;
  sleepHours: string;
  gutHealth: string;
  habitCompleted: boolean;
  xpEarned: number;
}

export default function Home() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user: authUser, isLoading: authLoading, isAuthenticated } = useAuth();
  const [dailyData, setDailyData] = useState({
    waterIntake: 0,
    mood: "",
    sleepHours: "",
    gutHealth: "",
    meals: [] as any[],
  });
  const [showMealLog, setShowMealLog] = useState(false);
  const [mealDescription, setMealDescription] = useState("");
  const [mealFeeling, setMealFeeling] = useState("");
  const [mealType, setMealType] = useState("");

  const today = new Date().toISOString().split('T')[0];

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: dailyLogs = [], isLoading: logsLoading } = useQuery<DailyLog[]>({
    queryKey: ["/api/logs", authUser?.id],
    enabled: !!authUser?.id,
  });

  const { data: userHabits = [], isLoading: habitsLoading } = useQuery<any[]>({
    queryKey: ["/api/habits", authUser?.id],
    enabled: !!authUser?.id,
  });

  const { data: userChallenges = [], isLoading: challengesLoading } = useQuery<any[]>({
    queryKey: ["/api/users", authUser?.id, "challenges"],
    enabled: !!authUser?.id,
  });

  const { data: userInsights = [], isLoading: insightsLoading } = useQuery<any[]>({
    queryKey: ["/api/insights", authUser?.id],
    enabled: !!authUser?.id,
  });

  const todaysLog = dailyLogs.find((log: DailyLog) => log.date === today);

  // Update form when today's log loads
  useEffect(() => {
    if (todaysLog) {
      setDailyData({
        waterIntake: todaysLog.waterIntake || 0,
        mood: todaysLog.mood || "",
        sleepHours: todaysLog.sleepHours || "",
        gutHealth: todaysLog.gutHealth || "",
        meals: todaysLog.mealsLogged || [],
      });
    }
  }, [todaysLog]);

  const saveLogMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/log", {
        ...data,
        userId: authUser?.id,
        date: today,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs", authUser?.id] });
      toast({
        title: "Daily update saved! ✨",
        description: "Your wellness data has been recorded.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Save failed",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const completeHabitMutation = useMutation({
    mutationFn: async ({ habitId }: { habitId: string }) => {
      const response = await apiRequest("POST", `/api/habits/${habitId}/complete`, {
        userId: authUser?.id,
        date: today,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs", authUser?.id] });
      toast({
        title: "Great job! 🎉",
        description: "Habit marked as complete for today.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({
        title: "Update failed",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleSaveLog = () => {
    const logData = {
      ...dailyData,
      mealsLogged: dailyData.meals.map((meal: any) => `${meal.description} (${meal.feeling})`)
    };
    saveLogMutation.mutate(logData);
  };

  const handleCompleteHabit = (habitId: string) => {
    completeHabitMutation.mutate({ habitId });
  };

  const handleAddMeal = () => {
    if (!mealDescription.trim() || !mealFeeling || !mealType) return;
    
    const newMeal = {
      type: mealType,
      description: mealDescription,
      feeling: mealFeeling,
      timestamp: new Date().toISOString()
    };
    
    setDailyData(prev => ({
      ...prev,
      meals: [...prev.meals, newMeal]
    }));
    
    setMealDescription("");
    setMealFeeling("");
    setMealType("");
    setShowMealLog(false);
    
    toast({
      title: "Meal logged! 🍽️",
      description: `Your ${mealType} has been added to today's log.`,
    });
  };

  // Calculate streak and stats
  const currentStreak = authUser?.currentStreak || 0;
  const recentLogs = dailyLogs.slice(-7);
  const weeklyWaterAvg = recentLogs.reduce((sum: number, log: DailyLog) => sum + (log.waterIntake || 0), 0) / Math.max(recentLogs.length, 1);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-muted-foreground">Loading your dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background" data-testid="home-dashboard">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Welcome back, {authUser?.firstName || authUser?.nickname || "Wellness Warrior"}! 👋
          </h1>
          <p className="text-xl text-muted-foreground">
            Ready to continue your wellness journey today?
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-md border-l-4 border-l-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Current Streak</p>
                  <p className="text-3xl font-bold text-primary">{currentStreak}</p>
                  <p className="text-xs text-muted-foreground">days</p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-l-4 border-l-blue-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Weekly Water Avg</p>
                  <p className="text-3xl font-bold text-blue-600">{weeklyWaterAvg.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">glasses</p>
                </div>
                <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Droplets className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-l-4 border-l-purple-500">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total XP</p>
                  <p className="text-3xl font-bold text-purple-600">{authUser?.totalXP || 0}</p>
                  <p className="text-xs text-muted-foreground">points</p>
                </div>
                <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md border-l-4 border-l-orange-500">
            <CardContent className="pt-6">
              {userChallenges.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Active Challenge</p>
                      <p className="text-lg font-bold text-orange-600">{userChallenges[0]?.challenge?.title}</p>
                      <p className="text-xs text-muted-foreground">{userChallenges[0]?.challenge?.description}</p>
                    </div>
                    <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                      <Target className="h-6 w-6 text-orange-500" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{userChallenges[0]?.progress || 0}%</span>
                    </div>
                    <Progress value={userChallenges[0]?.progress || 0} className="h-2" />
                    <div className="text-xs text-muted-foreground">
                      Day {userChallenges[0]?.currentDay || 1} of {userChallenges[0]?.challenge?.durationDays || 10}
                    </div>
                  </div>
                  
                  <Link href={`/challenges/${userChallenges[0]?.challengeId || userChallenges[0]?.challenge?.id}`}>
                    <Button variant="outline" size="sm" className="w-full" data-testid="button-view-challenge-details">
                      View Challenge Details
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Challenges</p>
                    <p className="text-3xl font-bold text-orange-600">0</p>
                    <p className="text-xs text-muted-foreground">joined</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                    <Target className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Daily Tracking */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Quick Check-In</span>
                  <Badge variant="outline">{today}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Water Intake */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center">
                      <span className="text-xl">💧</span>
                    </div>
                    <div>
                      <h3 className="font-medium">Water Intake</h3>
                      <p className="text-sm text-muted-foreground">How many glasses today?</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="number"
                      min="0"
                      max="20"
                      value={dailyData.waterIntake}
                      onChange={(e) => setDailyData(prev => ({ ...prev, waterIntake: parseInt(e.target.value) || 0 }))}
                      className="w-16 text-center"
                      data-testid="input-water-intake"
                    />
                    <span className="text-sm text-muted-foreground">glasses</span>
                  </div>
                </div>

                {/* Sleep */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center">
                      <span className="text-xl">😴</span>
                    </div>
                    <div>
                      <h3 className="font-medium">Sleep</h3>
                      <p className="text-sm text-muted-foreground">Hours you slept last night</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={dailyData.sleepHours}
                      onChange={(e) => setDailyData(prev => ({ ...prev, sleepHours: e.target.value }))}
                      className="w-16 text-center"
                      placeholder="8"
                      data-testid="input-sleep-hours"
                    />
                    <span className="text-sm text-muted-foreground">hours</span>
                  </div>
                </div>

                {/* Mood */}
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-pink-50 rounded-full flex items-center justify-center">
                      <span className="text-xl">💝</span>
                    </div>
                    <div>
                      <h3 className="font-medium">How are you feeling?</h3>
                      <p className="text-sm text-muted-foreground">Your overall mood today</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { value: '😊', label: 'Great' },
                      { value: '🙂', label: 'Good' },
                      { value: '😐', label: 'Okay' },
                      { value: '😔', label: 'Low' }
                    ].map((mood) => (
                      <button
                        key={mood.value}
                        type="button"
                        onClick={() => setDailyData(prev => ({ ...prev, mood: mood.value }))}
                        className={`p-3 rounded-lg border text-center transition-all ${
                          dailyData.mood === mood.value 
                            ? 'border-primary bg-primary/10 text-primary font-medium' 
                            : 'border-border hover:bg-muted'
                        }`}
                        data-testid={`button-mood-${mood.value}`}
                      >
                        <div className="text-2xl mb-1">{mood.value}</div>
                        <div className="text-xs">{mood.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Digestion */}
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center">
                      <span className="text-xl">🌿</span>
                    </div>
                    <div>
                      <h3 className="font-medium">How is your digestion?</h3>
                      <p className="text-sm text-muted-foreground">How your stomach feels today</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { value: 'great', emoji: '🎉', label: 'Great' },
                      { value: 'good', emoji: '✅', label: 'Good' },
                      { value: 'okay', emoji: '😐', label: 'Okay' },
                      { value: 'bloated', emoji: '🎈', label: 'Bloated' }
                    ].map((status) => (
                      <button
                        key={status.value}
                        type="button"
                        onClick={() => setDailyData(prev => ({ ...prev, gutHealth: status.value }))}
                        className={`p-3 rounded-lg border text-center transition-all ${
                          dailyData.gutHealth === status.value 
                            ? 'border-primary bg-primary/10 text-primary font-medium' 
                            : 'border-border hover:bg-muted'
                        }`}
                        data-testid={`button-gut-health-${status.value}`}
                      >
                        <div className="text-2xl mb-1">{status.emoji}</div>
                        <div className="text-xs">{status.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <Button 
                    onClick={handleSaveLog}
                    disabled={saveLogMutation.isPending}
                    className="w-full bg-green-600 hover:bg-green-700"
                    data-testid="button-save-daily-log"
                  >
                    {saveLogMutation.isPending ? "Saving..." : "Save Check-In"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Logs */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Updates</CardTitle>
              </CardHeader>
              <CardContent>
                {logsLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                  </div>
                ) : recentLogs.length > 0 ? (
                  <div className="space-y-3">
                    {recentLogs.slice().reverse().map((log: DailyLog) => (
                      <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <span className="text-sm font-medium">{log.date}</span>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <span>💧 {log.waterIntake}</span>
                            <span>{log.mood}</span>
                            <span>😴 {log.sleepHours}h</span>
                          </div>
                        </div>
                        {log.habitCompleted && (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm">No updates yet</p>
                    <p className="text-xs">Start tracking your wellness journey above!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Daily Habits */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Habits</CardTitle>
              </CardHeader>
              <CardContent>
                {habitsLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                  </div>
                ) : userHabits.length > 0 ? (
                  <div className="space-y-3">
                    {userHabits.map((habit: any) => (
                      <div key={habit.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-sm">{habit.title}</p>
                          <p className="text-xs text-gray-600">{habit.description}</p>
                        </div>
                        {todaysLog?.habitCompleted ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCompleteHabit(habit.id)}
                            disabled={completeHabitMutation.isPending}
                            data-testid={`button-complete-habit-${habit.id}`}
                          >
                            Complete
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    <Target className="h-12 w-12 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-sm">No habits selected yet</p>
                    <p className="text-xs">Complete your assessment to get personalized habit recommendations.</p>
                    <Link href="/intake">
                      <Button size="sm" className="mt-3" data-testid="button-start-intake">
                        Take Assessment
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Meal Logging Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span className="text-xl">🍽️</span>
                  <span>Today's Meals</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {dailyData.meals && dailyData.meals.length > 0 ? (
                  <div className="space-y-3">
                    {dailyData.meals.map((meal: any, index: number) => (
                      <div key={index} className="p-3 border rounded-lg bg-muted/30">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="capitalize font-medium text-primary">{meal.type}</span>
                          <span className="text-sm text-muted-foreground">{new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="font-medium">{meal.description}</p>
                        <p className="text-sm text-muted-foreground">Feeling: {meal.feeling}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">No meals logged today</p>
                )}
                
                {showMealLog ? (
                  <div className="p-4 border rounded-lg bg-muted/30">
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Meal type</label>
                        <div className="grid grid-cols-4 gap-2 mb-4">
                          {[
                            { value: 'breakfast', emoji: '🌅', label: 'Breakfast' },
                            { value: 'lunch', emoji: '🌞', label: 'Lunch' },
                            { value: 'dinner', emoji: '🌙', label: 'Dinner' },
                            { value: 'snack', emoji: '🍿', label: 'Snack' }
                          ].map((type) => (
                            <button
                              key={type.value}
                              onClick={() => setMealType(type.value)}
                              className={`p-2 rounded border text-center transition-all ${
                                mealType === type.value 
                                  ? 'border-primary bg-primary/10 text-primary font-medium' 
                                  : 'border-border hover:bg-muted'
                              }`}
                              data-testid={`button-meal-type-${type.value}`}
                            >
                              <div className="text-lg">{type.emoji}</div>
                              <div className="text-xs">{type.label}</div>
                            </button>
                          ))}
                        </div>
                        <label className="text-sm font-medium mb-2 block">What did you eat?</label>
                        <Input
                          placeholder="e.g., Grilled chicken salad with quinoa and avocado"
                          className="w-full"
                          value={mealDescription}
                          onChange={(e) => setMealDescription(e.target.value)}
                          data-testid="input-meal-description"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium mb-2 block">How do you feel after eating?</label>
                        <div className="grid grid-cols-5 gap-2">
                          {[
                            { value: 'energized', emoji: '⚡', label: 'Energized' },
                            { value: 'good', emoji: '✅', label: 'Good' },
                            { value: 'neutral', emoji: '😐', label: 'Neutral' },
                            { value: 'bloated', emoji: '🎈', label: 'Bloated' },
                            { value: 'tired', emoji: '😴', label: 'Tired' }
                          ].map((feeling) => (
                            <button
                              key={feeling.value}
                              onClick={() => setMealFeeling(feeling.value)}
                              className={`p-2 rounded border text-center transition-all ${
                                mealFeeling === feeling.value 
                                  ? 'border-primary bg-primary/10 text-primary font-medium' 
                                  : 'border-border hover:bg-muted'
                              }`}
                              data-testid={`button-meal-feeling-${feeling.value}`}
                            >
                              <div className="text-lg">{feeling.emoji}</div>
                              <div className="text-xs">{feeling.label}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button 
                          variant="outline" 
                          onClick={() => setShowMealLog(false)}
                          className="flex-1"
                          data-testid="button-cancel-meal"
                        >
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleAddMeal}
                          disabled={!mealDescription.trim() || !mealFeeling || !mealType}
                          className="flex-1 bg-orange-600 hover:bg-orange-700" 
                          data-testid="button-add-meal"
                        >
                          Add Meal
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <Button 
                    onClick={() => setShowMealLog(true)}
                    variant="outline"
                    className="w-full"
                    data-testid="button-log-meal"
                  >
                    <span className="mr-2">🍽️</span>
                    Log a Meal
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/challenges">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-challenges">
                    <Target className="mr-2 h-4 w-4" />
                    View Challenges
                  </Button>
                </Link>
                <Link href="/communities">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-community">
                    <Users className="mr-2 h-4 w-4" />
                    Community Feed
                  </Button>
                </Link>
                <Link href="/profile">
                  <Button variant="outline" className="w-full justify-start" data-testid="button-view-profile">
                    <Settings className="mr-2 h-4 w-4" />
                    Profile Settings
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Insights Section - Lower Priority */}
        {userInsights.length > 0 && (
          <div className="mt-8">
            <Card className="shadow-md border border-primary/20 bg-primary/5">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-primary/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">✨</span>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  Your Personalized Insights Are Ready!
                </h3>
                <p className="text-muted-foreground mb-4">
                  Based on your assessment, we've generated {userInsights.length} personalized insights and recommendations.
                </p>
                <Link href={`/insights-report/${authUser?.id}`}>
                  <Button data-testid="button-view-insights-report">
                    View My Insights Report
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}