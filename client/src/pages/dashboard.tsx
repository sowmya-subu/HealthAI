import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ProgressChart from "@/components/progress-chart";

export default function Dashboard() {
  const { userId } = useParams<{ userId: string }>();
  const [waterIntake, setWaterIntake] = useState(0);
  const [selectedMood, setSelectedMood] = useState<string>("");
  const [sleepHours, setSleepHours] = useState([7.5]);
  const [gutHealth, setGutHealth] = useState<string>("");
  const [mealText, setMealText] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const today = new Date().toISOString().split('T')[0];

  const { data: dailyLogs } = useQuery({
    queryKey: ["/api/logs", userId],
    enabled: !!userId,
  });

  const { data: habits } = useQuery({
    queryKey: ["/api/habits", userId],
    enabled: !!userId,
  });

  const { data: todayLog } = useQuery({
    queryKey: ["/api/logs", userId, today],
    enabled: !!userId,
    queryFn: async () => {
      const logs = await queryClient.getQueryData(["/api/logs", userId]) as any[];
      return logs?.find((log: any) => log.date === today);
    },
  });

  const logDataMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/log", {
        ...data,
        userId,
        date: today,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs", userId] });
      toast({
        title: "Logged! 📝",
        description: "Your daily data has been saved.",
      });
    },
    onError: (error) => {
      console.error("Log submission failed:", error);
      toast({
        title: "Couldn't save that",
        description: "Please try again.",
        variant: "destructive",
      });
    }
  });

  const completeHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      const response = await apiRequest("POST", `/api/habits/${habitId}/complete`, {
        userId,
        date: today,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/logs", userId] });
      toast({
        title: "Habit completed! 🎉",
        description: "Great job staying consistent with your wellness journey.",
      });
    },
  });

  const handleLogData = (field: string, value: any) => {
    logDataMutation.mutate({ [field]: value });
  };

  const addMeal = () => {
    if (mealText.trim()) {
      const existingMeals = todayLog?.mealsLogged || [];
      const updatedMeals = [...existingMeals, mealText.trim()];
      logDataMutation.mutate({ mealsLogged: updatedMeals });
      setMealText("");
    }
  };

  const streakDays = calculateStreak(Array.isArray(dailyLogs) ? dailyLogs : []);
  const currentHabit = Array.isArray(habits) ? habits[0] : null;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-dashboard-title">
            Your Wellness Dashboard
          </h1>
          <p className="text-muted-foreground">Track your daily habits and watch your progress unfold</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Today's Tracking */}
          <div className="lg:col-span-2 space-y-6">
            {/* Date and Streak */}
            <Card className="shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold">Today's Check-in</h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">🔥</span>
                    <span className="font-semibold text-primary" data-testid="text-streak">
                      {streakDays} day streak!
                    </span>
                  </div>
                </div>
                <p className="text-muted-foreground">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </CardContent>
            </Card>

            {/* Quick Tracking Cards */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Food Tracking */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-2xl mr-3">🍽️</span>
                    <h3 className="text-lg font-semibold">Food & Meals</h3>
                  </div>
                  <div className="space-y-3">
                    {todayLog?.mealsLogged?.map((meal: string, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <span className="text-sm" data-testid={`text-meal-${index}`}>{meal}</span>
                        <span className="text-green-600">✓</span>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Textarea
                        value={mealText}
                        onChange={(e) => setMealText(e.target.value)}
                        placeholder="Describe your meal..."
                        className="flex-1"
                        rows={2}
                        data-testid="input-meal"
                      />
                      <Button 
                        onClick={addMeal}
                        disabled={!mealText.trim() || logDataMutation.isPending}
                        data-testid="button-add-meal"
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Water Intake */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-2xl mr-3">💧</span>
                    <h3 className="text-lg font-semibold">Water Intake</h3>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2" data-testid="text-water-count">
                      {todayLog?.waterIntake || waterIntake} / 8
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">glasses today</p>
                    <div className="flex space-x-2 justify-center">
                      <Button
                        size="sm"
                        className="w-8 h-8 rounded-full"
                        onClick={() => {
                          const newCount = Math.min((todayLog?.waterIntake || waterIntake) + 1, 12);
                          setWaterIntake(newCount);
                          handleLogData("waterIntake", newCount);
                        }}
                        data-testid="button-water-plus"
                      >
                        +
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-8 h-8 rounded-full"
                        onClick={() => {
                          const newCount = Math.max((todayLog?.waterIntake || waterIntake) - 1, 0);
                          setWaterIntake(newCount);
                          handleLogData("waterIntake", newCount);
                        }}
                        data-testid="button-water-minus"
                      >
                        -
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Mood Tracking */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-2xl mr-3">😊</span>
                    <h3 className="text-lg font-semibold">How are you feeling?</h3>
                  </div>
                  <div className="flex justify-between">
                    {["😫", "😔", "😐", "😊", "🤩"].map((emoji, index) => (
                      <Button
                        key={emoji}
                        variant={selectedMood === emoji ? "default" : "ghost"}
                        className="text-3xl p-2 h-auto"
                        onClick={() => {
                          setSelectedMood(emoji);
                          handleLogData("mood", emoji);
                        }}
                        data-testid={`button-mood-${index}`}
                      >
                        {emoji}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Sleep Tracking */}
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-center mb-4">
                    <span className="text-2xl mr-3">😴</span>
                    <h3 className="text-lg font-semibold">Sleep Hours</h3>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2" data-testid="text-sleep-hours">
                      {sleepHours[0]}
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">hours last night</p>
                    <Slider
                      value={sleepHours}
                      onValueChange={(value) => {
                        setSleepHours(value);
                        handleLogData("sleepHours", value[0].toString());
                      }}
                      min={0}
                      max={12}
                      step={0.5}
                      className="w-full"
                      data-testid="slider-sleep"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Gut Health Check */}
            <Card className="shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <span className="text-2xl mr-3">🌱</span>
                  <h3 className="text-lg font-semibold">How's your tummy feeling today?</h3>
                </div>
                <div className="flex justify-between gap-2">
                  {[
                    { emoji: "🤢", label: "Bloated", value: "bloated" },
                    { emoji: "😕", label: "Irregular", value: "irregular" },
                    { emoji: "😊", label: "Good", value: "good" },
                    { emoji: "🤗", label: "Great", value: "great" }
                  ].map((option, index) => (
                    <Button
                      key={option.value}
                      variant={gutHealth === option.value ? "default" : "outline"}
                      className="flex-1 p-4 h-auto flex-col"
                      onClick={() => {
                        setGutHealth(option.value);
                        handleLogData("gutHealth", option.value);
                      }}
                      data-testid={`button-gut-health-${index}`}
                    >
                      <div className="text-2xl mb-1">{option.emoji}</div>
                      <div className="text-sm">{option.label}</div>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Progress & Insights */}
          <div className="space-y-6">
            {/* Today's Habit */}
            {currentHabit && (
              <Card className="shadow-md">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Today's Habit</h3>
                  <div className="bg-primary/5 p-4 rounded-lg">
                    <div className="flex items-center mb-3">
                      <span className="text-2xl mr-3">
                        {currentHabit.habitType === 'morning_hydration' ? '🥛' :
                         currentHabit.habitType === 'mindful_eating' ? '🍽️' :
                         currentHabit.habitType === 'evening_routine' ? '🌙' :
                         currentHabit.habitType === 'movement_break' ? '🚶‍♀️' : '🌿'}
                      </span>
                      <span className="font-medium" data-testid="text-current-habit-title">
                        {currentHabit.title}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4" data-testid="text-current-habit-description">
                      {currentHabit.description}
                    </p>
                    <Button
                      className="w-full"
                      onClick={() => completeHabitMutation.mutate(currentHabit.id)}
                      disabled={todayLog?.habitCompleted || completeHabitMutation.isPending}
                      data-testid="button-complete-habit"
                    >
                      {todayLog?.habitCompleted ? "Completed ✓" : "Mark Complete ✓"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Progress Chart */}
            <Card className="shadow-md">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Your Progress</h3>
                <ProgressChart logs={Array.isArray(dailyLogs) ? dailyLogs : []} />
              </CardContent>
            </Card>

            {/* Encouragement Message */}
            <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-6 rounded-xl">
              <div className="text-center">
                <span className="text-3xl mb-3 block">🌟</span>
                <h4 className="font-semibold mb-2" data-testid="text-encouragement-title">
                  You're doing great!
                </h4>
                <p className="text-sm text-muted-foreground" data-testid="text-encouragement-message">
                  {streakDays > 0 
                    ? `${streakDays} days of consistent tracking. Your gut will thank you for this mindful approach to wellness.`
                    : "Welcome to your wellness journey! Every small step counts toward better health."
                  }
                </p>
              </div>
            </div>

            {/* Quick Insights */}
            <Card className="shadow-md">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">This Week's Insights</h3>
                <div className="space-y-3">
                  {generateWeeklyInsights(Array.isArray(dailyLogs) ? dailyLogs : []).map((insight, index) => (
                    <div key={index} className={`p-3 rounded-lg ${insight.color}`}>
                      <p className="text-sm" data-testid={`text-weekly-insight-${index}`}>
                        {insight.message}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

function calculateStreak(logs: any[]): number {
  if (!logs.length) return 0;
  
  const sortedLogs = logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  let streak = 0;
  const today = new Date();
  
  for (let i = 0; i < sortedLogs.length; i++) {
    const logDate = new Date(sortedLogs[i].date);
    const daysDiff = Math.floor((today.getTime() - logDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === streak) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
}

function generateWeeklyInsights(logs: any[]) {
  const insights = [];
  
  if (logs.length >= 3) {
    const avgWater = logs.reduce((sum, log) => sum + (log.waterIntake || 0), 0) / logs.length;
    if (avgWater > 6) {
      insights.push({
        message: "💧 Your hydration has been excellent this week!",
        color: "bg-blue-50 text-blue-800"
      });
    }
    
    const goodMoodDays = logs.filter(log => ["😊", "🤩"].includes(log.mood)).length;
    if (goodMoodDays >= logs.length * 0.7) {
      insights.push({
        message: "😊 You're having more positive days this week!",
        color: "bg-green-50 text-green-800"
      });
    }
  }
  
  if (insights.length === 0) {
    insights.push({
      message: "🌱 Keep logging to unlock personalized insights!",
      color: "bg-gray-50 text-gray-800"
    });
  }
  
  return insights;
}
