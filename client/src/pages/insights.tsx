import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Insights() {
  const { userId } = useParams<{ userId: string }>();
  const { isAuthenticated } = useAuth();

  const { data: insights, isLoading } = useQuery({
    queryKey: ["/api/insights", userId],
    enabled: !!userId,
  });

  const { data: habits } = useQuery({
    queryKey: ["/api/habits", userId],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-6">
            <Skeleton className="h-24 w-full" />
            <div className="grid md:grid-cols-2 gap-6">
              <Skeleton className="h-48 w-full" />
              <Skeleton className="h-48 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const recommendedHabit = Array.isArray(habits) && habits.length > 0 ? habits[0] : null;

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Animation */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">✨</span>
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-insights-title">
            Your Personalized Insights
          </h1>
          <p className="text-muted-foreground">Based on your responses, here's what I noticed...</p>
        </div>

        {/* AI Insights Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {Array.isArray(insights) && insights.slice(0, isAuthenticated ? insights.length : 2).map((insight: any, index: number) => (
            <Card key={insight.id} className="shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600">
                      {insight.insightType === 'sleep' ? '💤' : 
                       insight.insightType === 'digestion' ? '🌱' : 
                       insight.insightType === 'energy' ? '⚡' : '💡'}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold" data-testid={`text-insight-title-${index}`}>
                    {insight.title}
                  </h3>
                </div>
                <p className="text-muted-foreground mb-4" data-testid={`text-insight-description-${index}`}>
                  {insight.description}
                </p>
                {insight.recommendation && (
                  <div className="bg-blue-50 p-3 rounded-lg">
                    <p className="text-sm text-blue-800" data-testid={`text-insight-recommendation-${index}`}>
                      💡 {insight.recommendation}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
          
          {/* Preview of hidden insights for non-authenticated users */}
          {!isAuthenticated && Array.isArray(insights) && insights.length > 2 && (
            <Card className="shadow-md border-dashed border-2 border-primary/30">
              <CardContent className="p-6 text-center">
                <div className="opacity-50">
                  <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">✨</span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">More Insights Available</h3>
                  <p className="text-muted-foreground text-sm">
                    {insights.length - 2} additional personalized insights waiting for you
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Daily Habit Recommendations */}
        <HabitRecommendations 
          userId={userId || ""} 
          isAuthenticated={isAuthenticated} 
          recommendedHabit={recommendedHabit}
          insightsCount={Array.isArray(insights) ? insights.length : 0}
        />

        {/* Action Section */}
        {!isAuthenticated && (
          <div className="bg-secondary/20 p-8 rounded-xl text-center">
            <h3 className="text-xl font-semibold mb-4">🌟 Save Your Progress & Unlock More</h3>
            <div className="grid md:grid-cols-2 gap-4 mb-6 text-sm text-muted-foreground">
              <div className="space-y-2">
                <p>✅ Access all {Array.isArray(insights) ? insights.length : 0} personalized insights</p>
                <p>✅ Get your daily habit recommendations</p>
              </div>
              <div className="space-y-2">
                <p>✅ Track progress and build streaks</p>
                <p>✅ Join wellness challenges</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href={`/login?assessmentUserId=${userId}`}>
                <Button size="lg" data-testid="button-create-account">
                  Create Free Account
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" size="lg" data-testid="button-continue-browsing">
                  Continue Browsing
                </Button>
              </Link>
            </div>
          </div>
        )}
        
        {isAuthenticated && (
          <div className="text-center">
            <Link href="/dashboard">
              <Button variant="outline" size="lg" data-testid="button-go-dashboard">
                View Your Dashboard
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

// Habit Recommendations Component
function HabitRecommendations({ 
  userId, 
  isAuthenticated, 
  recommendedHabit,
  insightsCount
}: { 
  userId: string; 
  isAuthenticated: boolean; 
  recommendedHabit: any;
  insightsCount: number;
}) {
  const { toast } = useToast();
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  
  const { data: habitRecommendations } = useQuery({
    queryKey: ["/api/habit-recommendations", userId],
    queryFn: async () => {
      const response = await fetch(`/api/habit-recommendations?assessmentUserId=${userId}`);
      if (!response.ok) throw new Error('Failed to fetch habit recommendations');
      return response.json();
    },
    enabled: isAuthenticated && !!userId,
  });

  const addHabitMutation = useMutation({
    mutationFn: async (habit: any) => {
      const response = await apiRequest("POST", "/api/habits/add", {
        habitType: habit.habitType,
        title: habit.title,
        description: habit.description
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({
        title: "Habit added! 🎉",
        description: "Your new habit is ready for tracking.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to add habit",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  });

  const toggleHabitSelection = (habitType: string) => {
    setSelectedHabits(prev => 
      prev.includes(habitType) 
        ? prev.filter(h => h !== habitType)
        : [...prev, habitType]
    );
  };

  const addSelectedHabits = async () => {
    if (!habitRecommendations) return;
    
    const habitsToAdd = habitRecommendations.filter((habit: any) => 
      selectedHabits.includes(habit.habitType)
    );
    
    for (const habit of habitsToAdd) {
      await addHabitMutation.mutateAsync(habit);
    }
    
    setSelectedHabits([]);
  };

  if (!isAuthenticated && recommendedHabit) {
    // Show single habit for non-authenticated users
    return (
      <div className="bg-primary/5 p-8 rounded-xl mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-4 text-center" data-testid="text-habit-title">
          Your Personalized Daily Habit
        </h2>
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center mb-4">
              <span className="text-3xl mr-4">
                {recommendedHabit.habitType === 'morning_hydration' ? '🥛' :
                 recommendedHabit.habitType === 'mindful_eating' ? '🍽️' :
                 recommendedHabit.habitType === 'evening_routine' ? '🌙' :
                 recommendedHabit.habitType === 'movement_break' ? '🚶‍♀️' : '🌿'}
              </span>
              <div>
                <h3 className="text-xl font-semibold" data-testid="text-recommended-habit-title">
                  {recommendedHabit.title}
                </h3>
                <p className="text-muted-foreground" data-testid="text-recommended-habit-description">
                  {recommendedHabit.description}
                </p>
              </div>
            </div>
            <p className="text-foreground mb-4">
              Based on your responses, this gentle practice could help support your wellness goals and create positive momentum in your daily routine.
            </p>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center">
                Create a free account to start tracking this habit and access all features
              </p>
              <Link href={`/login?assessmentUserId=${userId}`}>
                <Button className="w-full" data-testid="button-signup-to-track">
                  Sign Up to Start Tracking
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAuthenticated && habitRecommendations && Array.isArray(habitRecommendations)) {
    // Show multiple habit selection for authenticated users
    return (
      <div className="bg-primary/5 p-8 rounded-xl mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-4 text-center" data-testid="text-habit-title">
          Choose Your Daily Habits
        </h2>
        <p className="text-center text-muted-foreground mb-6">
          Select the habits you'd like to track daily. You can always add or remove habits later.
        </p>
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {habitRecommendations.map((habit: any, index: number) => (
            <Card 
              key={habit.habitType} 
              className={`cursor-pointer transition-all ${
                selectedHabits.includes(habit.habitType) 
                  ? 'border-primary bg-primary/5 shadow-md' 
                  : 'hover:bg-muted/50'
              }`}
              onClick={() => toggleHabitSelection(habit.habitType)}
            >
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className={`w-6 h-6 border-2 rounded flex items-center justify-center mt-1 ${
                    selectedHabits.includes(habit.habitType) 
                      ? 'border-primary bg-primary' 
                      : 'border-border'
                  }`}>
                    {selectedHabits.includes(habit.habitType) && (
                      <span className="text-primary-foreground text-xs">✓</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="text-2xl mr-2">{habit.icon}</span>
                      <h3 className="font-semibold text-foreground">{habit.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground">{habit.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        {selectedHabits.length > 0 && (
          <div className="text-center">
            <Button 
              onClick={addSelectedHabits}
              size="lg"
              disabled={addHabitMutation.isPending}
              data-testid="button-add-selected-habits"
            >
              {addHabitMutation.isPending 
                ? "Adding Habits..." 
                : `Add ${selectedHabits.length} Selected Habit${selectedHabits.length > 1 ? 's' : ''}`
              }
            </Button>
          </div>
        )}
        
        {selectedHabits.length === 0 && (
          <div className="text-center">
            <Link href="/home">
              <Button variant="outline" size="lg" data-testid="button-go-home">
                Continue to Daily Tracking
              </Button>
            </Link>
          </div>
        )}
      </div>
    );
  }

  return null;
}