import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Users, Shield, Trophy, ArrowRight, Check } from "lucide-react";
import { apiRequest, queryClient as defaultQueryClient } from "@/lib/queryClient";

export default function ProfileOnboarding() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    nickname: "",
    avatar: "",
    bio: "",
    defaultPrivacy: "private" as "private" | "group" | "public",
    allowDirectMessages: true,
    showInDirectory: false
  });

  const userId = new URLSearchParams(window.location.search).get("userId");

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("PATCH", `/api/users/${userId}/profile`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}/profile`] });
      toast({
        title: "Profile created! 🎉",
        description: "Welcome to the CoreAyur community. Let's explore together!",
      });
      setLocation(`/dashboard/${userId}`);
    },
    onError: (error) => {
      toast({
        title: "Profile setup failed",
        description: "Please try again or skip for now",
        variant: "destructive",
      });
    },
  });

  const avatarOptions = ["🌱", "🦋", "🌸", "🌿", "🌺", "🕊️", "🌊", "🌞", "🌙", "⭐"];

  const handleSubmit = () => {
    updateProfileMutation.mutate(formData);
  };

  const steps = [
    {
      title: "Create Your Profile",
      description: "Set up your wellness identity",
      icon: Sparkles
    },
    {
      title: "Privacy Preferences", 
      description: "Control what you share",
      icon: Shield
    },
    {
      title: "Community Features",
      description: "Discover what's possible",
      icon: Users
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6" data-testid="profile-onboarding">
      <div className="mx-auto max-w-2xl">
        {/* Progress Indicator */}
        <div className="mb-8 flex items-center justify-center space-x-4">
          {steps.map((stepInfo, index) => {
            const StepIcon = stepInfo.icon;
            const stepNumber = index + 1;
            const isActive = step === stepNumber;
            const isCompleted = step > stepNumber;
            
            return (
              <div key={stepNumber} className="flex items-center">
                <div className={`
                  flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all
                  ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 
                    isActive ? 'bg-blue-500 border-blue-500 text-white' : 
                    'bg-white border-gray-300 text-gray-400'}
                `}>
                  {isCompleted ? <Check className="h-6 w-6" /> : <StepIcon className="h-6 w-6" />}
                </div>
                {index < steps.length - 1 && (
                  <div className={`ml-4 h-0.5 w-16 ${step > stepNumber ? 'bg-green-500' : 'bg-gray-300'}`} />
                )}
              </div>
            );
          })}
        </div>

        <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-2xl font-bold text-gray-800">
              {steps[step - 1].title}
            </CardTitle>
            <p className="text-gray-600 mt-2">{steps[step - 1].description}</p>
          </CardHeader>

          <CardContent className="space-y-6">
            {step === 1 && (
              <>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="nickname" className="text-sm font-medium text-gray-700">
                      Choose a nickname (optional)
                    </Label>
                    <Input
                      id="nickname"
                      value={formData.nickname}
                      onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                      placeholder="e.g., WellnessWarrior, GutHealthGuru"
                      className="mt-1"
                      data-testid="input-nickname"
                    />
                    <p className="text-xs text-gray-500 mt-1">This is how others will see you in the community</p>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-700">
                      Pick your avatar
                    </Label>
                    <div className="grid grid-cols-5 gap-3 mt-2">
                      {avatarOptions.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => setFormData({ ...formData, avatar: emoji })}
                          className={`
                            p-3 text-2xl border-2 rounded-lg transition-all hover:scale-110
                            ${formData.avatar === emoji ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                          `}
                          data-testid={`avatar-${emoji}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="bio" className="text-sm font-medium text-gray-700">
                      Share a bit about yourself (optional)
                    </Label>
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="What brings you to your wellness journey?"
                      className="mt-1"
                      rows={3}
                      data-testid="input-bio"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button 
                    onClick={() => setStep(2)} 
                    className="bg-blue-600 hover:bg-blue-700"
                    data-testid="button-next-step1"
                  >
                    Next: Privacy <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-6">
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start space-x-3">
                      <Shield className="h-5 w-5 text-yellow-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-yellow-800">Privacy First</h4>
                        <p className="text-sm text-yellow-700 mt-1">
                          All your wellness data is private by default. You choose what to share and when.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-700">
                        Default sharing level for new activities
                      </Label>
                      <div className="grid grid-cols-3 gap-3 mt-2">
                        {[
                          { value: "private", label: "Private", desc: "Only you can see", icon: "🔒" },
                          { value: "group", label: "Group", desc: "Share with groups", icon: "👥" },
                          { value: "public", label: "Public", desc: "Everyone can see", icon: "🌍" }
                        ].map((option) => (
                          <button
                            key={option.value}
                            onClick={() => setFormData({ ...formData, defaultPrivacy: option.value as any })}
                            className={`
                              p-4 border-2 rounded-lg text-center transition-all
                              ${formData.defaultPrivacy === option.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}
                            `}
                            data-testid={`privacy-${option.value}`}
                          >
                            <div className="text-2xl mb-2">{option.icon}</div>
                            <div className="font-medium text-sm">{option.label}</div>
                            <div className="text-xs text-gray-500 mt-1">{option.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label className="text-sm font-medium">Allow community messages</Label>
                          <p className="text-xs text-gray-500">Let others send you encouragement and tips</p>
                        </div>
                        <Switch
                          checked={formData.allowDirectMessages}
                          onCheckedChange={(checked) => setFormData({ ...formData, allowDirectMessages: checked })}
                          data-testid="switch-messages"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label className="text-sm font-medium">Show in community directory</Label>
                          <p className="text-xs text-gray-500">Let others find and connect with you</p>
                        </div>
                        <Switch
                          checked={formData.showInDirectory}
                          onCheckedChange={(checked) => setFormData({ ...formData, showInDirectory: checked })}
                          data-testid="switch-directory"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(1)}
                    data-testid="button-back-step2"
                  >
                    Back
                  </Button>
                  <Button 
                    onClick={() => setStep(3)} 
                    className="bg-blue-600 hover:bg-blue-700"
                    data-testid="button-next-step2"
                  >
                    Next: Community <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="space-y-6">
                  <div className="text-center">
                    <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-2">Welcome to the Community!</h3>
                    <p className="text-gray-600">
                      Here's what you can explore in your wellness journey:
                    </p>
                  </div>

                  <div className="grid gap-4">
                    <div className="flex items-start space-x-4 p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                      <div className="text-2xl">🎯</div>
                      <div>
                        <h4 className="font-medium">Join Challenges</h4>
                        <p className="text-sm text-gray-600">
                          Participate in community challenges like "10-Day Fiber Fix" or "Hydration Hero"
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4 p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                      <div className="text-2xl">👥</div>
                      <div>
                        <h4 className="font-medium">Create Groups</h4>
                        <p className="text-sm text-gray-600">
                          Find your tribe or create private groups with friends and family
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4 p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                      <div className="text-2xl">🏆</div>
                      <div>
                        <h4 className="font-medium">Earn Badges</h4>
                        <p className="text-sm text-gray-600">
                          Celebrate milestones and build streaks with beautiful achievement badges
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-4 p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg">
                      <div className="text-2xl">📱</div>
                      <div>
                        <h4 className="font-medium">Share Progress</h4>
                        <p className="text-sm text-gray-600">
                          Share your daily wins with privacy controls - you decide what's visible
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <Shield className="h-4 w-4 text-gray-600" />
                      <span className="text-sm font-medium text-gray-700">Privacy Reminder</span>
                    </div>
                    <p className="text-xs text-gray-600">
                      You can change your privacy settings anytime in your profile. 
                      We'll always ask before sharing anything about your wellness journey.
                    </p>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(2)}
                    data-testid="button-back-step3"
                  >
                    Back
                  </Button>
                  <div className="space-x-3">
                    <Button 
                      variant="outline" 
                      onClick={() => setLocation(`/dashboard/${userId}`)}
                      data-testid="button-skip"
                    >
                      Skip for now
                    </Button>
                    <Button 
                      onClick={handleSubmit}
                      disabled={updateProfileMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                      data-testid="button-complete"
                    >
                      {updateProfileMutation.isPending ? "Setting up..." : "Complete Setup"}
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}