import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Link, useParams } from "wouter";
import { 
  Target, 
  Trophy, 
  Users, 
  Clock,
  CheckCircle,
  Calendar,
  TrendingUp,
  Lightbulb,
  Award,
  ArrowLeft
} from "lucide-react";

interface Challenge {
  id: string;
  title: string;
  description: string;
  detailedDescription?: string;
  durationDays: number;
  difficulty: string;
  category: string;
  goal: string;
  tips: string[];
  benefits: string[];
  requirements: string[];
  createdAt: string;
}

interface ChallengeParticipant {
  id: string;
  userId: string;
  userName: string;
  progress: number;
  currentDay: number;
  completedTasks: number;
  totalTasks: number;
  joinedAt: string;
  isActive: boolean;
}

export default function ChallengeDetail() {
  const { challengeId } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user: authUser } = useAuth();
  
  if (!challengeId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Challenge not found</p>
      </div>
    );
  }

  const { data: challenge, isLoading: challengeLoading } = useQuery<Challenge>({
    queryKey: ["/api/challenges", challengeId],
  });

  const { data: participants = [], isLoading: participantsLoading } = useQuery<ChallengeParticipant[]>({
    queryKey: ["/api/challenges", challengeId, "participants"],
  });

  const { data: userParticipation } = useQuery({
    queryKey: ["/api/challenges", challengeId, "user", authUser?.id],
    enabled: !!authUser?.id,
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/challenges/${challengeId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: authUser?.id }),
      });
      if (!response.ok) throw new Error('Failed to join challenge');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      toast({
        title: "Challenge joined! 🎉",
        description: "You're now part of this wellness challenge.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to join",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  if (challengeLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!challenge) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Challenge Not Found</h1>
          <Link href="/challenges">
            <Button>Browse Challenges</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isParticipating = !!userParticipation;
  const activeParticipants = participants.filter(p => p.isActive);
  const topPerformers = activeParticipants
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 10);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-6">
          <Link href="/home">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Challenge Overview */}
        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-3xl font-bold text-gray-800 mb-2">
                  {challenge.title}
                </CardTitle>
                <p className="text-gray-600 mb-4">{challenge.description}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {challenge.durationDays} days
                  </div>
                  <div className="flex items-center">
                    <Users className="h-4 w-4 mr-1" />
                    {activeParticipants.length} participants
                  </div>
                  <Badge variant={challenge.difficulty === 'beginner' ? 'secondary' : challenge.difficulty === 'intermediate' ? 'default' : 'destructive'}>
                    {challenge.difficulty}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                {!isParticipating ? (
                  <Button 
                    onClick={() => joinChallengeMutation.mutate()}
                    disabled={joinChallengeMutation.isPending}
                    size="lg"
                    data-testid="button-join-challenge"
                  >
                    <Target className="h-4 w-4 mr-2" />
                    {joinChallengeMutation.isPending ? "Joining..." : "Join Challenge"}
                  </Button>
                ) : (
                  <div className="text-center">
                    <div className="text-sm text-gray-600 mb-2">Your Progress</div>
                    <div className="text-3xl font-bold text-green-600">{userParticipation.progress || 0}%</div>
                    <div className="text-sm text-gray-500">
                      Day {userParticipation.currentDay || 1} of {challenge.durationDays}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tips">Tips & Guide</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Target className="h-5 w-5 mr-2" />
                    Challenge Goal
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">{challenge.goal}</p>
                  {challenge.detailedDescription && (
                    <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                      <p className="text-blue-800 text-sm">{challenge.detailedDescription}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Award className="h-5 w-5 mr-2" />
                    Benefits
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {challenge.benefits?.map((benefit, index) => (
                      <li key={index} className="flex items-start">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                        <span className="text-gray-700 text-sm">{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tips">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="h-5 w-5 mr-2" />
                  Tips for Success
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {challenge.tips?.map((tip, index) => (
                    <div key={index} className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-400">
                      <p className="text-gray-800">{tip}</p>
                    </div>
                  ))}
                </div>

                {challenge.requirements?.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-semibold text-gray-800 mb-3">Requirements</h3>
                    <ul className="space-y-2">
                      {challenge.requirements.map((req, index) => (
                        <li key={index} className="flex items-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                          <span className="text-gray-700 text-sm">{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaderboard">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Trophy className="h-5 w-5 mr-2" />
                  Top Performers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {topPerformers.map((participant, index) => (
                    <div key={participant.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                          index === 0 ? 'bg-yellow-500' : 
                          index === 1 ? 'bg-gray-400' :
                          index === 2 ? 'bg-amber-600' : 'bg-blue-500'
                        }`}>
                          {index + 1}
                        </div>
                        <Avatar>
                          <AvatarFallback>
                            {participant.userName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{participant.userName}</p>
                          <p className="text-sm text-gray-600">Day {participant.currentDay}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">{participant.progress}%</div>
                        <div className="text-sm text-gray-500">
                          {participant.completedTasks}/{participant.totalTasks} tasks
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="community">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Challenge Community
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Connect with Others</h3>
                  <p className="text-gray-600 mb-4">
                    Share your progress and get motivated by other participants!
                  </p>
                  <Link href="/communities">
                    <Button>
                      Join Community Discussion
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}