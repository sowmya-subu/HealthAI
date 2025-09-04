import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { 
  User, 
  Settings, 
  Shield, 
  Bell, 
  Trophy, 
  LogOut,
  Save
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user: authUser, isLoading: authLoading, isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    nickname: "",
    bio: "",
    defaultPrivacy: "private",
    allowDirectMessages: true,
    showInDirectory: false,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: userProfile, isLoading: profileLoading } = useQuery<any>({
    queryKey: ["/api/users", authUser?.id, "profile"],
    enabled: !!authUser?.id,
  });

  const { data: userBadges = [], isLoading: badgesLoading } = useQuery<any[]>({
    queryKey: ["/api/users", authUser?.id, "badges"],
    enabled: !!authUser?.id,
  });

  // Update form when profile loads
  useEffect(() => {
    if (userProfile) {
      setFormData({
        nickname: userProfile.nickname || "",
        bio: userProfile.bio || "",
        defaultPrivacy: userProfile.defaultPrivacy || "private",
        allowDirectMessages: userProfile.allowDirectMessages ?? true,
        showInDirectory: userProfile.showInDirectory ?? false,
      });
    }
  }, [userProfile]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("PATCH", `/api/users/${authUser?.id}/profile`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", authUser?.id, "profile"] });
      toast({
        title: "Profile updated! ✨",
        description: "Your changes have been saved successfully.",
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
          window.location.href = "/api/login";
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading profile...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6" data-testid="profile-page">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">
              Your Profile
            </h1>
            <p className="text-xl text-gray-600">
              Manage your account settings and privacy preferences
            </p>
          </div>
          <Button 
            variant="outline"
            onClick={handleLogout}
            className="flex items-center space-x-2"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4" />
            <span>Log Out</span>
          </Button>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Profile Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={userProfile?.firstName || ""}
                        disabled
                        className="bg-gray-50"
                        data-testid="input-firstname"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Managed by your Replit account
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={userProfile?.lastName || ""}
                        disabled
                        className="bg-gray-50"
                        data-testid="input-lastname"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        Managed by your Replit account
                      </p>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={userProfile?.email || ""}
                      disabled
                      className="bg-gray-50"
                      data-testid="input-email"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Managed by your Replit account
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="nickname">Display Name</Label>
                    <Input
                      id="nickname"
                      value={formData.nickname}
                      onChange={(e) => setFormData(prev => ({ ...prev, nickname: e.target.value }))}
                      placeholder="How you'd like to be known in the community"
                      data-testid="input-nickname"
                    />
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                      placeholder="Tell the community a bit about your wellness journey..."
                      rows={3}
                      data-testid="textarea-bio"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={updateProfileMutation.isPending}
                    className="w-full"
                    data-testid="button-save-profile"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Privacy Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Privacy Settings</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="defaultPrivacy">Default Privacy Level</Label>
                  <select
                    id="defaultPrivacy"
                    value={formData.defaultPrivacy}
                    onChange={(e) => setFormData(prev => ({ ...prev, defaultPrivacy: e.target.value }))}
                    className="w-full mt-1 rounded-md border border-gray-300 bg-background px-3 py-2"
                    data-testid="select-default-privacy"
                  >
                    <option value="private">Private (Only Me)</option>
                    <option value="group">Share with Groups</option>
                    <option value="public">Public Community</option>
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Default privacy setting for your posts and activities
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="allowDirectMessages">Allow Direct Messages</Label>
                    <p className="text-sm text-gray-500">
                      Let other community members send you private messages
                    </p>
                  </div>
                  <Switch
                    id="allowDirectMessages"
                    checked={formData.allowDirectMessages}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowDirectMessages: checked }))}
                    data-testid="switch-allow-messages"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="showInDirectory">Show in Community Directory</Label>
                    <p className="text-sm text-gray-500">
                      Make your profile discoverable in the community directory
                    </p>
                  </div>
                  <Switch
                    id="showInDirectory"
                    checked={formData.showInDirectory}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, showInDirectory: checked }))}
                    data-testid="switch-show-directory"
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start space-x-2">
                    <Shield className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium">Privacy First Approach</p>
                      <p>
                        Your data is always private by default. You have full control over what you share 
                        and with whom. We never share your personal information with third parties.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats & Achievements */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Trophy className="h-5 w-5" />
                  <span>Your Progress</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">{userProfile?.totalXP || 0}</div>
                  <div className="text-sm text-gray-600">Total XP</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{userProfile?.currentStreak || 0}</div>
                    <div className="text-xs text-gray-600">Current Streak</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-600">{userProfile?.longestStreak || 0}</div>
                    <div className="text-xs text-gray-600">Best Streak</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Badges */}
            <Card>
              <CardHeader>
                <CardTitle>Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                {badgesLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                  </div>
                ) : userBadges.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {userBadges.map((badge: any) => (
                      <div key={badge.id} className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-2xl mb-1">{badge.icon}</div>
                        <div className="text-xs font-semibold">{badge.name}</div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm">No badges yet</p>
                    <p className="text-xs">Complete challenges to earn achievements!</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}