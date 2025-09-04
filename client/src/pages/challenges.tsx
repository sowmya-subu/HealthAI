import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Users, Trophy, Target, Clock, CheckCircle, ArrowRight } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: string;
  duration: number;
  xpReward: number;
  participantCount: number;
  isGlobal: boolean;
  startDate?: string;
  endDate?: string;
}

interface ChallengeParticipant {
  id: string;
  challengeId: string;
  userId: string;
  progress: number;
  isCompleted: boolean;
  joinedAt: string;
}

export default function Challenges() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("discover");
  const { user } = useAuth();
  
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please log in to view challenges.</p>
        </div>
      </div>
    );
  }
  
  const userId = user.id;

  const { data: challenges = [], isLoading: challengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
  });

  const { data: userChallenges = [], isLoading: userChallengesLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/users", userId, "challenges"],
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: string) => {
      const response = await apiRequest("POST", `/api/challenges/${challengeId}/join`, { userId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "challenges"] });
      toast({
        title: "Challenge joined! 🎉",
        description: "You're all set! Start tracking your progress today.",
      });
    },
    onError: (error) => {
      toast({
        title: "Couldn't join challenge",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const getChallengeIcon = (type: string) => {
    const icons: Record<string, string> = {
      fiber_fix: "🥗",
      hydration_boost: "💧", 
      sleep_routine: "😴",
      movement: "🏃‍♀️",
      mindfulness: "🧘‍♀️",
      nutrition: "🍎",
    };
    return icons[type] || "🎯";
  };

  const getChallengeColor = (type: string) => {
    const colors: Record<string, string> = {
      fiber_fix: "bg-green-500",
      hydration_boost: "bg-blue-500",
      sleep_routine: "bg-purple-500",
      movement: "bg-orange-500",
      mindfulness: "bg-pink-500",
      nutrition: "bg-yellow-500",
    };
    return colors[type] || "bg-gray-500";
  };

  const renderChallengeCard = (challenge: Challenge, isJoined = false, participant?: ChallengeParticipant) => (
    <Card key={challenge.id} className="hover:shadow-lg transition-shadow" data-testid={`challenge-${challenge.id}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-3 rounded-full ${getChallengeColor(challenge.type)} text-white text-xl`}>
              {getChallengeIcon(challenge.type)}
            </div>
            <div>
              <CardTitle className="text-lg">{challenge.title}</CardTitle>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                <div className="flex items-center space-x-1">
                  <Clock className="h-4 w-4" />
                  <span>{challenge.duration} days</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Users className="h-4 w-4" />
                  <span>{challenge.participantCount} joined</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Trophy className="h-4 w-4" />
                  <span>{challenge.xpReward} XP</span>
                </div>
              </div>
            </div>
          </div>
          {isJoined && (
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              <CheckCircle className="h-3 w-3 mr-1" />
              Joined
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-gray-600 mb-4">{challenge.description}</p>
        
        {isJoined && participant && (
          <div className="space-y-3 mb-4">
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium">Progress</span>
              <span className="text-gray-600">
                {participant.progress}/{challenge.duration} days
              </span>
            </div>
            <Progress 
              value={(participant.progress / challenge.duration) * 100} 
              className="h-2"
            />
            {participant.isCompleted && (
              <div className="flex items-center space-x-2 text-green-600 text-sm font-medium">
                <Trophy className="h-4 w-4" />
                <span>Challenge completed! 🎉</span>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            {challenge.isGlobal ? (
              <Badge variant="outline" className="text-xs">Global Challenge</Badge>
            ) : (
              <Badge variant="outline" className="text-xs">Group Challenge</Badge>
            )}
          </div>
          
          {!isJoined ? (
            <Button 
              onClick={() => joinChallengeMutation.mutate(challenge.id)}
              disabled={joinChallengeMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
              data-testid={`join-challenge-${challenge.id}`}
            >
              {joinChallengeMutation.isPending ? "Joining..." : "Join Challenge"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button variant="outline" disabled>
              <CheckCircle className="mr-2 h-4 w-4" />
              Joined
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  if (challengesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading challenges...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6" data-testid="challenges-page">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Wellness Challenges
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Join our community challenges to build healthy habits together. 
            Track your progress and celebrate wins with fellow wellness warriors!
          </p>
        </div>

        {/* Challenge Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-green-600">{challenges.length}</div>
              <div className="text-sm text-gray-600 mt-1">Active Challenges</div>
            </CardContent>
          </Card>
          <Card className="text-center bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-blue-600">{userChallenges.length}</div>
              <div className="text-sm text-gray-600 mt-1">Your Challenges</div>
            </CardContent>
          </Card>
          <Card className="text-center bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-purple-600">
                {challenges.reduce((total, c) => total + c.participantCount, 0)}
              </div>
              <div className="text-sm text-gray-600 mt-1">Total Participants</div>
            </CardContent>
          </Card>
        </div>

        {/* Challenge Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/80 backdrop-blur">
            <TabsTrigger 
              value="discover" 
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
              data-testid="tab-discover"
            >
              <Target className="mr-2 h-4 w-4" />
              Discover Challenges
            </TabsTrigger>
            <TabsTrigger 
              value="my-challenges" 
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              data-testid="tab-my-challenges"
            >
              <CheckCircle className="mr-2 h-4 w-4" />
              My Challenges ({userChallenges.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="discover" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {challenges
                .filter(challenge => !userChallenges.some(uc => uc.id === challenge.id))
                .map(challenge => renderChallengeCard(challenge))}
            </div>
            
            {challenges.filter(challenge => !userChallenges.some(uc => uc.id === challenge.id)).length === 0 && (
              <div className="text-center py-12">
                <Trophy className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  You've joined all available challenges!
                </h3>
                <p className="text-gray-500">
                  Check back soon for new challenges or create your own group challenge.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="my-challenges" className="space-y-6">
            {userChallengesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading your challenges...</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {userChallenges.map(challenge => renderChallengeCard(challenge, true))}
              </div>
            )}
            
            {userChallenges.length === 0 && !userChallengesLoading && (
              <div className="text-center py-12">
                <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No challenges joined yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Join your first challenge to start building healthy habits with the community!
                </p>
                <Button 
                  onClick={() => setSelectedTab("discover")}
                  className="bg-green-600 hover:bg-green-700"
                  data-testid="button-discover-challenges"
                >
                  Discover Challenges
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}