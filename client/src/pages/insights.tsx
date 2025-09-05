import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/useAuth";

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
          <div className="text-center mb-8">
            <Skeleton className="w-20 h-20 rounded-full mx-auto mb-4" />
            <Skeleton className="h-8 w-80 mx-auto mb-2" />
            <Skeleton className="h-4 w-60 mx-auto" />
          </div>
        </div>
      </div>
    );
  }

  const recommendedHabit = Array.isArray(habits) ? habits[0] : null;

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
          {Array.isArray(insights) && insights.map((insight: any, index: number) => (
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
        </div>

        {/* Daily Habit Recommendation */}
        {recommendedHabit && (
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
                {isAuthenticated ? (
                  <Link href="/home">
                    <Button className="w-full" data-testid="button-try-habit">
                      Start Tracking This Habit ✓
                    </Button>
                  </Link>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground text-center">
                      Create a free account to start tracking this habit and access all features
                    </p>
                    <Link href="/login">
                      <Button className="w-full" data-testid="button-signup-to-track">
                        Sign Up to Start Tracking
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Action Section */}
        {!isAuthenticated && (
          <div className="bg-secondary/20 p-8 rounded-xl text-center">
            <h3 className="text-xl font-semibold mb-4">🌟 Unlock Your Full Wellness Journey</h3>
            <div className="grid md:grid-cols-2 gap-4 mb-6 text-sm text-muted-foreground">
              <div className="space-y-2">
                <p>✅ Save your personalized insights</p>
                <p>✅ Track daily habits and progress</p>
              </div>
              <div className="space-y-2">
                <p>✅ Join wellness challenges</p>
                <p>✅ Connect with our community</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/login">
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
