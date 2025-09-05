import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { ArrowLeft, Plus, Target } from "lucide-react";

export default function DetailedInsights() {
  const { userId } = useParams<{ userId: string }>();
  const { user: authUser, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);

  const { data: insights = [], isLoading: insightsLoading } = useQuery({
    queryKey: ["/api/insights", userId],
    enabled: !!userId,
  });

  const { data: userHabits = [] } = useQuery({
    queryKey: ["/api/habits", userId],
    enabled: !!userId,
  });

  const { data: habitRecommendations = [] } = useQuery({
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

  if (insightsLoading) {
    return (
      <div className="min-h-screen bg-background py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-48 mb-6" />
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/home">
            <Button variant="ghost" className="mb-4" data-testid="button-back-home">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-insights-report-title">
            Your Complete Wellness Report
          </h1>
          <p className="text-muted-foreground">Detailed insights based on your responses and tracking patterns</p>
        </div>

        {/* Personalization Callout */}
        <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
              <Target className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Getting More Personal</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            As you continue tracking your daily wellness data, your insights become increasingly accurate and personalized. 
            The more you use CoreAyur, the better we understand your unique patterns and can provide tailored recommendations.
          </p>
        </div>

        {/* Detailed Insights */}
        <div className="space-y-6 mb-8">
          <h2 className="text-2xl font-bold text-foreground">Your Insights in Detail</h2>
          
          {insights.map((insight: any, index: number) => (
            <Card key={insight.id} className="shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-xl">
                      {insight.insightType === 'sleep' ? '💤' : 
                       insight.insightType === 'digestion' ? '🌱' : 
                       insight.insightType === 'energy' ? '⚡' : 
                       insight.insightType === 'constitution' ? '🧘‍♀️' : '💡'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold" data-testid={`text-detailed-insight-title-${index}`}>
                      {insight.title}
                    </h3>
                    <Badge variant="secondary" className="mt-1">
                      {insight.insightType.charAt(0).toUpperCase() + insight.insightType.slice(1)} Focus
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground" data-testid={`text-detailed-insight-description-${index}`}>
                  {insight.description}
                </p>
                
                {insight.recommendation && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">💡 Personalized Recommendation</h4>
                    <p className="text-blue-800 text-sm" data-testid={`text-detailed-insight-recommendation-${index}`}>
                      {insight.recommendation}
                    </p>
                  </div>
                )}
                
                {/* Explanation based on insight type */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Why This Matters</h4>
                  <p className="text-gray-700 text-sm">
                    {insight.insightType === 'sleep' && 
                      "Quality sleep is foundational to wellness. Your sleep patterns directly affect digestion, energy levels, and overall vitality."
                    }
                    {insight.insightType === 'digestion' && 
                      "In Ayurveda, strong digestion (agni) is key to health. When digestion is balanced, your body can properly absorb nutrients and eliminate toxins."
                    }
                    {insight.insightType === 'energy' && 
                      "Energy fluctuations often signal imbalances in your daily routines, diet, or stress levels. Stable energy supports consistent wellness habits."
                    }
                    {insight.insightType === 'constitution' && 
                      "Your unique constitution (prakriti) determines what foods, activities, and routines will best support your natural balance and vitality."
                    }
                    {!['sleep', 'digestion', 'energy', 'constitution'].includes(insight.insightType) &&
                      "This insight reflects patterns in your wellness journey that can guide you toward more effective and sustainable health practices."
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Habit Recommendations */}
        {habitRecommendations.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4">Recommended Habits Based on Your Insights</h2>
            <p className="text-muted-foreground mb-6">
              These habits are specifically chosen to address the patterns we've identified in your wellness data.
            </p>
            
            <div className="grid md:grid-cols-2 gap-4 mb-6">
              {habitRecommendations.slice(0, 2).map((habit: any, index: number) => {
                const isAlreadyAdded = userHabits.some((userHabit: any) => userHabit.habitType === habit.habitType);
                
                return (
                  <Card 
                    key={habit.habitType} 
                    className={`cursor-pointer transition-all ${
                      isAlreadyAdded 
                        ? 'border-green-500 bg-green-50' 
                        : selectedHabits.includes(habit.habitType) 
                          ? 'border-primary bg-primary/5 shadow-md' 
                          : 'hover:bg-muted/50'
                    }`}
                    onClick={() => !isAlreadyAdded && toggleHabitSelection(habit.habitType)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className={`w-6 h-6 border-2 rounded flex items-center justify-center mt-1 ${
                          isAlreadyAdded 
                            ? 'border-green-500 bg-green-500' 
                            : selectedHabits.includes(habit.habitType) 
                              ? 'border-primary bg-primary' 
                              : 'border-border'
                        }`}>
                          {(isAlreadyAdded || selectedHabits.includes(habit.habitType)) && (
                            <span className="text-white text-xs">✓</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center mb-2">
                            <span className="text-2xl mr-2">{habit.icon}</span>
                            <h3 className="font-semibold text-foreground">{habit.title}</h3>
                            {isAlreadyAdded && (
                              <Badge variant="secondary" className="ml-2 text-xs">Added</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{habit.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            
            {selectedHabits.length > 0 && (
              <div className="text-center">
                <Button 
                  onClick={addSelectedHabits}
                  size="lg"
                  disabled={addHabitMutation.isPending}
                  data-testid="button-add-selected-habits"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {addHabitMutation.isPending 
                    ? "Adding Habits..." 
                    : `Add ${selectedHabits.length} Selected Habit${selectedHabits.length > 1 ? 's' : ''}`
                  }
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="text-center">
          <Link href="/home">
            <Button variant="outline" size="lg" data-testid="button-return-dashboard">
              Return to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}