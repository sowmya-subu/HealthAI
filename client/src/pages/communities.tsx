import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  Plus, 
  Users, 
  Sparkles, 
  Shield, 
  Globe, 
  Lock,
  Trophy,
  Target,
  Calendar,
  ThumbsUp,
  Eye
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface CommunityPost {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  privacyLevel: "private" | "group" | "public";
  groupId?: string;
  groupName?: string;
  postType: "progress" | "celebration" | "question" | "general";
  createdAt: string;
  reactions: {
    hearts: number;
    thumbsUp: number;
    sparkles: number;
  };
  userReaction?: string;
  commentsCount: number;
}

interface Group {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  privacyLevel: "public" | "private";
  category: string;
}

export default function Communities() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("feed");
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostPrivacy, setNewPostPrivacy] = useState<"private" | "group" | "public">("private");
  const [newPostType, setNewPostType] = useState<"progress" | "celebration" | "question" | "general">("general");
  const { user } = useAuth();
  
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please log in to view communities.</p>
        </div>
      </div>
    );
  }
  
  const userId = user.id;

  const { data: posts = [], isLoading: postsLoading } = useQuery<CommunityPost[]>({
    queryKey: ["/api/community/posts"],
  });

  const { data: groups = [], isLoading: groupsLoading } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  const { data: userGroups = [], isLoading: userGroupsLoading } = useQuery<Group[]>({
    queryKey: ["/api/users", userId, "groups"],
  });

  const createPostMutation = useMutation({
    mutationFn: async (postData: any) => {
      const response = await apiRequest("POST", "/api/community/posts", postData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
      setShowNewPost(false);
      setNewPostContent("");
      toast({
        title: "Post shared! 🎉",
        description: "Your post has been shared with the community.",
      });
    },
    onError: () => {
      toast({
        title: "Couldn't share post",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const reactToPostMutation = useMutation({
    mutationFn: async ({ postId, reaction }: { postId: string; reaction: string }) => {
      const response = await apiRequest("POST", `/api/community/posts/${postId}/react`, {
        userId,
        reaction
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/community/posts"] });
    },
  });

  const getPostTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      progress: Target,
      celebration: Trophy,
      question: MessageCircle,
      general: Users,
    };
    return icons[type] || Users;
  };

  const getPostTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      progress: "bg-blue-500",
      celebration: "bg-yellow-500",
      question: "bg-purple-500",
      general: "bg-green-500",
    };
    return colors[type] || "bg-gray-500";
  };

  const getPrivacyIcon = (privacy: string) => {
    const icons: Record<string, any> = {
      private: Lock,
      group: Users,
      public: Globe,
    };
    return icons[privacy] || Lock;
  };

  const handleCreatePost = () => {
    if (!newPostContent.trim()) {
      toast({
        title: "Post is empty",
        description: "Please add some content to your post",
        variant: "destructive",
      });
      return;
    }

    createPostMutation.mutate({
      userId,
      content: newPostContent,
      privacyLevel: newPostPrivacy,
      postType: newPostType,
    });
  };

  const handleReaction = (postId: string, reaction: string) => {
    reactToPostMutation.mutate({ postId, reaction });
  };

  const renderPost = (post: CommunityPost) => {
    const PostTypeIcon = getPostTypeIcon(post.postType);
    const PrivacyIcon = getPrivacyIcon(post.privacyLevel);
    
    return (
      <Card key={post.id} className="mb-6" data-testid={`post-${post.id}`}>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-blue-500 flex items-center justify-center text-white font-semibold">
                {(post.userName || 'U').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-semibold text-gray-800">{post.userName || 'Anonymous'}</h4>
                  <div className={`p-1 rounded-full ${getPostTypeColor(post.postType)} text-white`}>
                    <PostTypeIcon className="h-3 w-3" />
                  </div>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                  <div className="flex items-center space-x-1">
                    <PrivacyIcon className="h-3 w-3" />
                    <span className="capitalize">{post.privacyLevel}</span>
                  </div>
                  {post.groupName && (
                    <Badge variant="outline" className="text-xs">
                      {post.groupName}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <p className="text-gray-700 mb-4">{post.content}</p>
          
          <div className="flex items-center justify-between border-t pt-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-red-500"
                onClick={() => handleReaction(post.id, "heart")}
                data-testid={`react-heart-${post.id}`}
              >
                <Heart className={`h-4 w-4 mr-1 ${post.userReaction === "heart" ? "fill-red-500 text-red-500" : ""}`} />
                {post.reactions.hearts}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-blue-500"
                onClick={() => handleReaction(post.id, "thumbsUp")}
                data-testid={`react-thumbsup-${post.id}`}
              >
                <ThumbsUp className={`h-4 w-4 mr-1 ${post.userReaction === "thumbsUp" ? "fill-blue-500 text-blue-500" : ""}`} />
                {post.reactions.thumbsUp}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-yellow-500"
                onClick={() => handleReaction(post.id, "sparkles")}
                data-testid={`react-sparkles-${post.id}`}
              >
                <Sparkles className={`h-4 w-4 mr-1 ${post.userReaction === "sparkles" ? "fill-yellow-500 text-yellow-500" : ""}`} />
                {post.reactions.sparkles}
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 hover:text-green-500"
                data-testid={`comment-${post.id}`}
              >
                <MessageCircle className="h-4 w-4 mr-1" />
                {post.commentsCount}
              </Button>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-800"
              data-testid={`share-${post.id}`}
            >
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderGroup = (group: Group) => (
    <Card key={group.id} className="hover:shadow-lg transition-shadow" data-testid={`group-${group.id}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 text-white">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg">{group.name}</CardTitle>
              <div className="flex items-center space-x-2 mt-1 text-sm text-gray-600">
                <span>{group.memberCount} members</span>
                <Badge variant="outline" className="text-xs">
                  {group.category}
                </Badge>
              </div>
            </div>
          </div>
          <Badge variant={group.privacyLevel === "public" ? "default" : "secondary"}>
            {group.privacyLevel === "public" ? <Globe className="h-3 w-3 mr-1" /> : <Lock className="h-3 w-3 mr-1" />}
            {group.privacyLevel}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-gray-600 mb-4">{group.description}</p>
        <Button className="w-full" data-testid={`join-group-${group.id}`}>
          Join Group
        </Button>
      </CardContent>
    </Card>
  );

  if (postsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6">
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading community...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 p-6" data-testid="communities-page">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            CoreAyur Community
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Connect with fellow wellness warriors. Share your journey, celebrate wins, 
            and support each other on the path to better health.
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="text-center bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-green-600">{posts.length}</div>
              <div className="text-sm text-gray-600 mt-1">Community Posts</div>
            </CardContent>
          </Card>
          <Card className="text-center bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-blue-600">{groups.length}</div>
              <div className="text-sm text-gray-600 mt-1">Active Groups</div>
            </CardContent>
          </Card>
          <Card className="text-center bg-white/80 backdrop-blur">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-purple-600">
                {groups.reduce((total, g) => total + g.memberCount, 0)}
              </div>
              <div className="text-sm text-gray-600 mt-1">Total Members</div>
            </CardContent>
          </Card>
        </div>

        {/* New Post Button */}
        <div className="mb-6">
          <Dialog open={showNewPost} onOpenChange={setShowNewPost}>
            <DialogTrigger asChild>
              <Button className="w-full bg-green-600 hover:bg-green-700" data-testid="button-new-post">
                <Plus className="mr-2 h-4 w-4" />
                Share with Community
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-green-600" />
                  <span>Share Your Progress</span>
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="post-content">What's happening in your wellness journey?</Label>
                  <Textarea
                    id="post-content"
                    placeholder="Share your progress, ask a question, or celebrate a win..."
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    className="mt-2"
                    rows={4}
                    data-testid="textarea-post-content"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="post-type">Post Type</Label>
                    <Select value={newPostType} onValueChange={(value: any) => setNewPostType(value)}>
                      <SelectTrigger data-testid="select-post-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General Update</SelectItem>
                        <SelectItem value="progress">Progress Share</SelectItem>
                        <SelectItem value="celebration">Celebration</SelectItem>
                        <SelectItem value="question">Question</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="post-privacy">Privacy</Label>
                    <Select value={newPostPrivacy} onValueChange={(value: any) => setNewPostPrivacy(value)}>
                      <SelectTrigger data-testid="select-post-privacy">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="private">Private (Only Me)</SelectItem>
                        <SelectItem value="group">Share with Groups</SelectItem>
                        <SelectItem value="public">Public Community</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {newPostPrivacy !== "private" && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <Shield className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium">Privacy Reminder</p>
                        <p>
                          {newPostPrivacy === "group" 
                            ? "This will be shared with your joined groups. Group members will be able to see and interact with your post."
                            : "This will be visible to the entire CoreAyur community. Anyone can see and interact with your post."
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex space-x-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowNewPost(false)}
                    className="flex-1"
                    data-testid="button-cancel-post"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleCreatePost}
                    disabled={createPostMutation.isPending || !newPostContent.trim()}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                    data-testid="button-share-post"
                  >
                    {createPostMutation.isPending ? "Sharing..." : "Share"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/80 backdrop-blur">
            <TabsTrigger 
              value="feed" 
              className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
              data-testid="tab-community-feed"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Community Feed
            </TabsTrigger>
            <TabsTrigger 
              value="groups" 
              className="data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              data-testid="tab-groups"
            >
              <Users className="mr-2 h-4 w-4" />
              Groups ({userGroups.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            {posts.length > 0 ? (
              posts.map(post => renderPost(post))
            ) : (
              <div className="text-center py-12">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No posts yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Be the first to share your wellness journey with the community!
                </p>
                <Button 
                  onClick={() => setShowNewPost(true)}
                  className="bg-green-600 hover:bg-green-700"
                  data-testid="button-first-post"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create First Post
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="groups" className="space-y-6">
            {groupsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-4 text-gray-600">Loading groups...</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {groups.map(group => renderGroup(group))}
              </div>
            )}
            
            {groups.length === 0 && !groupsLoading && (
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-600 mb-2">
                  No groups available yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Groups will appear here as the community grows. Check back soon!
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}