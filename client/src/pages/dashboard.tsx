import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { 
  Calendar, 
  TrendingUp,
  Target,
  Users,
  Sparkles,
  ArrowRight,
  Award
} from "lucide-react";

interface WeeklyProgress {
  week: string;
  completedDays: number;
  totalDays: number;
}

export default function Dashboard() {
  const { user } = useAuth();
  
  // Mock data for dashboard overview
  const weeklyProgress: WeeklyProgress[] = [
    { week: "This week", completedDays: 4, totalDays: 7 },
    { week: "Last week", completedDays: 6, totalDays: 7 },
    { week: "2 weeks ago", completedDays: 5, totalDays: 7 },
  ];

  const { data: userChallenges = [] } = useQuery<any[]>({
    queryKey: ["/api/users", user?.id, "challenges"],
    enabled: !!user?.id,
  });

  const { data: dailyLogs = [] } = useQuery<any[]>({
    queryKey: ["/api/logs", user?.id],
    enabled: !!user?.id,
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground">
            Your wellness progress and activity summary
          </p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Logs</p>
                  <p className="text-2xl font-bold text-foreground">{dailyLogs.length}</p>
                </div>
                <Calendar className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Challenges</p>
                  <p className="text-2xl font-bold text-foreground">{userChallenges.length}</p>
                </div>
                <Target className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Streak Days</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dailyLogs.length > 0 ? Math.min(dailyLogs.length, 7) : 0}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">XP Earned</p>
                  <p className="text-2xl font-bold text-foreground">
                    {dailyLogs.reduce((sum: number, log: any) => sum + (log.xpEarned || 0), 0)}
                  </p>
                </div>
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Weekly Progress */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Weekly Progress Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {weeklyProgress.map((week, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium">{week.week}</span>
                        <span className="text-muted-foreground">
                          {week.completedDays}/{week.totalDays} days
                        </span>
                      </div>
                      <Progress 
                        value={(week.completedDays / week.totalDays) * 100} 
                        className="h-2"
                      />
                    </div>
                  ))}
                </div>
                
                <div className="mt-6 pt-6 border-t">
                  <Link href="/home">
                    <div className="flex items-center justify-between p-4 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors cursor-pointer">
                      <div>
                        <p className="font-medium text-foreground">Log Today's Progress</p>
                        <p className="text-sm text-muted-foreground">Track your daily wellness habits</p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-primary" />
                    </div>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Active Challenges */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Active Challenges
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userChallenges.length > 0 ? (
                  <div className="space-y-4">
                    {userChallenges.slice(0, 2).map((challenge: any, index: number) => (
                      <div key={challenge.id || index} className="p-4 border rounded-lg">
                        <h4 className="font-medium mb-2">{challenge.title}</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{challenge.progress || 0}%</span>
                          </div>
                          <Progress value={challenge.progress || 0} className="h-2" />
                        </div>
                      </div>
                    ))}
                    <Link href="/challenges">
                      <div className="text-center p-3 border border-dashed rounded-lg hover:bg-muted transition-colors cursor-pointer">
                        <p className="text-sm text-primary font-medium">View All Challenges</p>
                      </div>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Target className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground mb-4">No active challenges yet</p>
                    <Link href="/challenges">
                      <div className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors cursor-pointer">
                        Join a Challenge
                      </div>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Community Quick Access */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Community
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center py-4">
                    <Users className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-3">
                      Connect with others on their wellness journey
                    </p>
                    <Link href="/communities">
                      <div className="inline-flex items-center px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition-colors cursor-pointer">
                        Join Community
                      </div>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}