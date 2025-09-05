import { 
  type User, 
  type InsertUser,
  type UpsertUser,
  type IntakeResponse,
  type InsertIntakeResponse,
  type DailyLog,
  type InsertDailyLog,
  type UserHabit,
  type InsertUserHabit,
  type Insight,
  type InsertInsight,
  type Group,
  type InsertGroup,
  type GroupMember,
  type InsertGroupMember,
  type Challenge,
  type InsertChallenge,
  type ChallengeParticipant,
  type InsertChallengeParticipant,
  type Badge,
  type InsertBadge,
  type UserBadge,
  type InsertUserBadge,
  type CommunityPost,
  type InsertCommunityPost,
  type PostReaction,
  type InsertPostReaction
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Intake operations
  createIntakeResponse(response: InsertIntakeResponse): Promise<IntakeResponse>;
  getIntakeResponseByEmail(email: string): Promise<IntakeResponse | undefined>;
  getIntakeResponseByUserId(userId: string): Promise<IntakeResponse | undefined>;

  // Daily log operations
  createDailyLog(log: InsertDailyLog): Promise<DailyLog>;
  getDailyLogsByUserId(userId: string): Promise<DailyLog[]>;
  getDailyLogByUserAndDate(userId: string, date: string): Promise<DailyLog | undefined>;
  updateDailyLog(id: string, updates: Partial<InsertDailyLog>): Promise<DailyLog | undefined>;

  // User habits operations
  createUserHabit(habit: InsertUserHabit): Promise<UserHabit>;
  getUserHabitsByUserId(userId: string): Promise<UserHabit[]>;
  updateUserHabit(id: string, updates: Partial<InsertUserHabit>): Promise<UserHabit | undefined>;

  // Insights operations
  createInsight(insight: InsertInsight): Promise<Insight>;
  getInsightsByUserId(userId: string): Promise<Insight[]>;

  // Community Features - Groups
  createGroup(group: InsertGroup): Promise<Group>;
  getGroup(id: string): Promise<Group | undefined>;
  getAllGroups(): Promise<Group[]>;
  updateGroup(id: string, updates: Partial<InsertGroup>): Promise<Group | undefined>;
  addGroupMember(member: InsertGroupMember): Promise<GroupMember>;
  removeGroupMember(groupId: string, userId: string): Promise<boolean>;
  getGroupMembers(groupId: string): Promise<GroupMember[]>;
  getUserGroups(userId: string): Promise<Group[]>;

  // Community Features - Challenges
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  getChallenge(id: string): Promise<Challenge | undefined>;
  getAllChallenges(): Promise<Challenge[]>;
  getActiveChallenges(): Promise<Challenge[]>;
  getGroupChallenges(groupId: string): Promise<Challenge[]>;
  updateChallenge(id: string, updates: Partial<InsertChallenge>): Promise<Challenge | undefined>;
  joinChallenge(participant: InsertChallengeParticipant): Promise<ChallengeParticipant>;
  leaveChallenge(challengeId: string, userId: string): Promise<boolean>;
  getChallengeParticipants(challengeId: string): Promise<ChallengeParticipant[]>;
  getUserChallenges(userId: string): Promise<Challenge[]>;
  updateChallengeProgress(challengeId: string, userId: string, progress: number): Promise<ChallengeParticipant | undefined>;

  // Community Features - Badges
  createBadge(badge: InsertBadge): Promise<Badge>;
  getAllBadges(): Promise<Badge[]>;
  awardBadge(userBadge: InsertUserBadge): Promise<UserBadge>;
  getUserBadges(userId: string): Promise<Badge[]>;

  // Community Features - Posts
  createPost(post: InsertCommunityPost): Promise<CommunityPost>;
  getPost(id: string): Promise<CommunityPost | undefined>;
  getGroupPosts(groupId: string): Promise<CommunityPost[]>;
  getUserPosts(userId: string): Promise<CommunityPost[]>;
  getFeedPosts(userId: string): Promise<CommunityPost[]>; // Posts visible to user based on their groups
  getAllPosts(): Promise<CommunityPost[]>; // Get all public posts
  addReaction(reaction: InsertPostReaction): Promise<PostReaction>;
  removeReaction(postId: string, userId: string): Promise<boolean>;
  getPostReactions(postId: string): Promise<PostReaction[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private intakeResponses: Map<string, IntakeResponse>;
  private dailyLogs: Map<string, DailyLog>;
  private userHabits: Map<string, UserHabit>;
  private insights: Map<string, Insight>;
  // Community storage
  private groups: Map<string, Group>;
  private groupMembers: Map<string, GroupMember>;
  private challenges: Map<string, Challenge>;
  private challengeParticipants: Map<string, ChallengeParticipant>;
  private badges: Map<string, Badge>;
  private userBadges: Map<string, UserBadge>;
  private communityPosts: Map<string, CommunityPost>;
  private postReactions: Map<string, PostReaction>;

  constructor() {
    this.users = new Map();
    this.intakeResponses = new Map();
    this.dailyLogs = new Map();
    this.userHabits = new Map();
    this.insights = new Map();
    // Initialize community storage
    this.groups = new Map();
    this.groupMembers = new Map();
    this.challenges = new Map();
    this.challengeParticipants = new Map();
    this.badges = new Map();
    this.userBadges = new Map();
    this.communityPosts = new Map();
    this.postReactions = new Map();
    
    // Initialize default badges will be added later
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id, 
      email: insertUser.email || null,
      password: insertUser.password || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      firstName: insertUser.firstName || null,
      lastName: insertUser.lastName || null,
      profileImageUrl: insertUser.profileImageUrl || null,
      nickname: insertUser.nickname || null,
      avatar: insertUser.avatar || null,
      bio: insertUser.bio || null,
      defaultPrivacy: insertUser.defaultPrivacy || "private",
      allowDirectMessages: insertUser.allowDirectMessages ?? true,
      showInDirectory: insertUser.showInDirectory ?? false,
      totalXP: insertUser.totalXP || 0,
      currentStreak: insertUser.currentStreak || 0,
      longestStreak: insertUser.longestStreak || 0,
      lastCheckInDate: insertUser.lastCheckInDate || null,
      completedOnboarding: insertUser.completedOnboarding ?? false
    };
    this.users.set(id, user);
    return user;
  }

  // Intake operations
  async createIntakeResponse(insertResponse: InsertIntakeResponse): Promise<IntakeResponse> {
    const id = randomUUID();
    const response: IntakeResponse = {
      ...insertResponse,
      id,
      createdAt: new Date(),
      userId: insertResponse.userId || null
    };
    this.intakeResponses.set(id, response);
    return response;
  }

  async getIntakeResponseByEmail(email: string): Promise<IntakeResponse | undefined> {
    return Array.from(this.intakeResponses.values()).find(response => response.email === email);
  }

  async getIntakeResponsesByUserId(userId: string): Promise<IntakeResponse[]> {
    return Array.from(this.intakeResponses.values()).filter(response => response.userId === userId);
  }

  async getIntakeResponseByUserId(userId: string): Promise<IntakeResponse | undefined> {
    return Array.from(this.intakeResponses.values()).find(response => response.userId === userId);
  }

  // Daily log operations
  async createDailyLog(insertLog: InsertDailyLog): Promise<DailyLog> {
    const id = randomUUID();
    const log: DailyLog = {
      ...insertLog,
      id,
      createdAt: new Date(),
      userId: insertLog.userId || null,
      waterIntake: insertLog.waterIntake || null,
      mood: insertLog.mood || null,
      sleepHours: insertLog.sleepHours || null,
      gutHealth: insertLog.gutHealth || null,
      mealsLogged: insertLog.mealsLogged || null,
      habitCompleted: insertLog.habitCompleted || null,
      notes: insertLog.notes || null,
      photo: insertLog.photo || null,
      shareLevel: insertLog.shareLevel || "private",
      xpEarned: insertLog.xpEarned || 0
    };
    this.dailyLogs.set(id, log);
    return log;
  }

  async getDailyLogsByUserId(userId: string): Promise<DailyLog[]> {
    return Array.from(this.dailyLogs.values()).filter(log => log.userId === userId);
  }

  async getDailyLogByUserAndDate(userId: string, date: string): Promise<DailyLog | undefined> {
    return Array.from(this.dailyLogs.values()).find(log => log.userId === userId && log.date === date);
  }

  async updateDailyLog(id: string, updates: Partial<InsertDailyLog>): Promise<DailyLog | undefined> {
    const log = this.dailyLogs.get(id);
    if (log) {
      const updatedLog = { ...log, ...updates };
      this.dailyLogs.set(id, updatedLog);
      return updatedLog;
    }
    return undefined;
  }

  // User habits operations
  async createUserHabit(insertHabit: InsertUserHabit): Promise<UserHabit> {
    const id = randomUUID();
    const habit: UserHabit = {
      ...insertHabit,
      id,
      createdAt: new Date(),
      userId: insertHabit.userId || null,
      isActive: insertHabit.isActive ?? true
    };
    this.userHabits.set(id, habit);
    return habit;
  }

  async getUserHabitsByUserId(userId: string): Promise<UserHabit[]> {
    return Array.from(this.userHabits.values()).filter(habit => habit.userId === userId && habit.isActive);
  }

  async updateUserHabit(id: string, updates: Partial<InsertUserHabit>): Promise<UserHabit | undefined> {
    const habit = this.userHabits.get(id);
    if (habit) {
      const updatedHabit = { ...habit, ...updates };
      this.userHabits.set(id, updatedHabit);
      return updatedHabit;
    }
    return undefined;
  }

  // Insights operations
  async createInsight(insertInsight: InsertInsight): Promise<Insight> {
    const id = randomUUID();
    const insight: Insight = {
      ...insertInsight,
      id,
      createdAt: new Date(),
      userId: insertInsight.userId || null,
      recommendation: insertInsight.recommendation || null
    };
    this.insights.set(id, insight);
    return insight;
  }

  async getInsightsByUserId(userId: string): Promise<Insight[]> {
    return Array.from(this.insights.values()).filter(insight => insight.userId === userId);
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (user) {
      const updatedUser = { ...user, ...updates, updatedAt: new Date() };
      this.users.set(id, updatedUser);
      return updatedUser;
    }
    return undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id);
    if (existingUser) {
      const updatedUser = {
        ...existingUser,
        ...userData,
        updatedAt: new Date()
      };
      this.users.set(userData.id, updatedUser);
      return updatedUser;
    } else {
      const newUser: User = {
        ...userData,
        email: userData.email || null,
        password: userData.password || null,
        firstName: userData.firstName || null,
        lastName: userData.lastName || null,
        profileImageUrl: userData.profileImageUrl || null,
        nickname: null,
        avatar: null,
        bio: null,
        defaultPrivacy: "private",
        allowDirectMessages: true,
        showInDirectory: false,
        totalXP: 0,
        currentStreak: 0,
        longestStreak: 0,
        lastCheckInDate: null,
        completedOnboarding: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.users.set(userData.id, newUser);
      return newUser;
    }
  }

  // Community Features - Groups
  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const id = randomUUID();
    const group: Group = {
      ...insertGroup,
      id,
      createdAt: new Date(),
      type: insertGroup.type || "public",
      memberCount: insertGroup.memberCount || 0,
      isActive: insertGroup.isActive ?? true,
      creatorId: insertGroup.creatorId || null,
      description: insertGroup.description || null
    };
    this.groups.set(id, group);
    return group;
  }

  async getGroup(id: string): Promise<Group | undefined> {
    return this.groups.get(id);
  }

  async getAllGroups(): Promise<Group[]> {
    return Array.from(this.groups.values()).filter(group => group.isActive);
  }

  async updateGroup(id: string, updates: Partial<InsertGroup>): Promise<Group | undefined> {
    const group = this.groups.get(id);
    if (group) {
      const updatedGroup = { ...group, ...updates };
      this.groups.set(id, updatedGroup);
      return updatedGroup;
    }
    return undefined;
  }

  async addGroupMember(member: InsertGroupMember): Promise<GroupMember> {
    const id = randomUUID();
    const groupMember: GroupMember = {
      ...member,
      id,
      joinedAt: new Date(),
      role: member.role || "member",
      groupId: member.groupId || null,
      userId: member.userId || null
    };
    this.groupMembers.set(id, groupMember);
    
    // Update group member count
    const group = this.groups.get(member.groupId!);
    if (group) {
      group.memberCount = (group.memberCount || 0) + 1;
      this.groups.set(member.groupId!, group);
    }
    
    return groupMember;
  }

  async removeGroupMember(groupId: string, userId: string): Promise<boolean> {
    const membersArray = Array.from(this.groupMembers.entries());
    for (const [id, member] of membersArray) {
      if (member.groupId === groupId && member.userId === userId) {
        this.groupMembers.delete(id);
        
        // Update group member count
        const group = this.groups.get(groupId);
        if (group && group.memberCount) {
          group.memberCount = Math.max(0, group.memberCount - 1);
          this.groups.set(groupId, group);
        }
        
        return true;
      }
    }
    return false;
  }

  async getGroupMembers(groupId: string): Promise<GroupMember[]> {
    return Array.from(this.groupMembers.values()).filter(member => member.groupId === groupId);
  }

  async getUserGroups(userId: string): Promise<Group[]> {
    const userGroupIds = Array.from(this.groupMembers.values())
      .filter(member => member.userId === userId)
      .map(member => member.groupId);
    
    return Array.from(this.groups.values())
      .filter(group => userGroupIds.includes(group.id) && group.isActive);
  }

  // Community Features - Challenges
  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const id = randomUUID();
    const challenge: Challenge = {
      ...insertChallenge,
      id,
      createdAt: new Date(),
      xpReward: insertChallenge.xpReward || 50,
      isGlobal: insertChallenge.isGlobal ?? true,
      participantCount: insertChallenge.participantCount || 0,
      isActive: insertChallenge.isActive ?? true,
      groupId: insertChallenge.groupId || null,
      creatorId: insertChallenge.creatorId || null,
      startDate: insertChallenge.startDate || null,
      endDate: insertChallenge.endDate || null
    };
    this.challenges.set(id, challenge);
    return challenge;
  }

  async getChallenge(id: string): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }

  async getAllChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(challenge => challenge.isActive);
  }

  async getActiveChallenges(): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(challenge => challenge.isActive);
  }

  async getGroupChallenges(groupId: string): Promise<Challenge[]> {
    return Array.from(this.challenges.values()).filter(challenge => 
      challenge.groupId === groupId && challenge.isActive
    );
  }

  async updateChallenge(id: string, updates: Partial<InsertChallenge>): Promise<Challenge | undefined> {
    const challenge = this.challenges.get(id);
    if (challenge) {
      const updatedChallenge = { ...challenge, ...updates };
      this.challenges.set(id, updatedChallenge);
      return updatedChallenge;
    }
    return undefined;
  }

  async joinChallenge(participant: InsertChallengeParticipant): Promise<ChallengeParticipant> {
    const id = randomUUID();
    const challengeParticipant: ChallengeParticipant = {
      ...participant,
      id,
      joinedAt: new Date(),
      progress: participant.progress || 0,
      isCompleted: participant.isCompleted || false,
      challengeId: participant.challengeId || null,
      userId: participant.userId || null,
      completedAt: participant.completedAt || null
    };
    this.challengeParticipants.set(id, challengeParticipant);
    
    // Update challenge participant count
    const challenge = this.challenges.get(participant.challengeId!);
    if (challenge) {
      challenge.participantCount = (challenge.participantCount || 0) + 1;
      this.challenges.set(participant.challengeId!, challenge);
    }
    
    return challengeParticipant;
  }

  async leaveChallenge(challengeId: string, userId: string): Promise<boolean> {
    const participantsArray = Array.from(this.challengeParticipants.entries());
    for (const [id, participant] of participantsArray) {
      if (participant.challengeId === challengeId && participant.userId === userId) {
        this.challengeParticipants.delete(id);
        
        // Update challenge participant count
        const challenge = this.challenges.get(challengeId);
        if (challenge && challenge.participantCount) {
          challenge.participantCount = Math.max(0, challenge.participantCount - 1);
          this.challenges.set(challengeId, challenge);
        }
        
        return true;
      }
    }
    return false;
  }

  async getChallengeParticipants(challengeId: string): Promise<ChallengeParticipant[]> {
    return Array.from(this.challengeParticipants.values()).filter(participant => 
      participant.challengeId === challengeId
    );
  }

  async getUserChallenges(userId: string): Promise<Challenge[]> {
    const userChallengeIds = Array.from(this.challengeParticipants.values())
      .filter(participant => participant.userId === userId)
      .map(participant => participant.challengeId);
    
    return Array.from(this.challenges.values())
      .filter(challenge => userChallengeIds.includes(challenge.id) && challenge.isActive);
  }

  async updateChallengeProgress(challengeId: string, userId: string, progress: number): Promise<ChallengeParticipant | undefined> {
    const participantsArray = Array.from(this.challengeParticipants.entries());
    for (const [id, participant] of participantsArray) {
      if (participant.challengeId === challengeId && participant.userId === userId) {
        const updatedParticipant = { 
          ...participant, 
          progress,
          isCompleted: progress >= (this.challenges.get(challengeId)?.duration || 0),
          completedAt: progress >= (this.challenges.get(challengeId)?.duration || 0) ? new Date() : null
        };
        this.challengeParticipants.set(id, updatedParticipant);
        return updatedParticipant;
      }
    }
    return undefined;
  }

  // Community Features - Badges
  async createBadge(insertBadge: InsertBadge): Promise<Badge> {
    const id = randomUUID();
    const badge: Badge = {
      ...insertBadge,
      id,
      createdAt: new Date(),
      xpValue: insertBadge.xpValue || 10,
      rarity: insertBadge.rarity || "common",
      requirement: insertBadge.requirement || null
    };
    this.badges.set(id, badge);
    return badge;
  }

  async getAllBadges(): Promise<Badge[]> {
    return Array.from(this.badges.values());
  }

  async awardBadge(userBadge: InsertUserBadge): Promise<UserBadge> {
    const id = randomUUID();
    const badge: UserBadge = {
      ...userBadge,
      id,
      earnedAt: new Date(),
      userId: userBadge.userId || null,
      badgeId: userBadge.badgeId || null
    };
    this.userBadges.set(id, badge);
    return badge;
  }

  async getUserBadges(userId: string): Promise<Badge[]> {
    const userBadgeIds = Array.from(this.userBadges.values())
      .filter(userBadge => userBadge.userId === userId)
      .map(userBadge => userBadge.badgeId);
    
    return Array.from(this.badges.values())
      .filter(badge => userBadgeIds.includes(badge.id));
  }

  // Community Features - Posts
  async createPost(insertPost: InsertCommunityPost): Promise<CommunityPost> {
    const id = randomUUID();
    const post: CommunityPost = {
      ...insertPost,
      id,
      createdAt: new Date(),
      visibility: insertPost.visibility || "group",
      reactions: insertPost.reactions || [],
      isAnonymous: insertPost.isAnonymous || false,
      userId: insertPost.userId || null,
      groupId: insertPost.groupId || null,
      challengeId: insertPost.challengeId || null,
      content: insertPost.content || null,
      photo: insertPost.photo || null,
      metadata: insertPost.metadata || null
    };
    this.communityPosts.set(id, post);
    return post;
  }

  async getPost(id: string): Promise<CommunityPost | undefined> {
    return this.communityPosts.get(id);
  }

  async getGroupPosts(groupId: string): Promise<CommunityPost[]> {
    return Array.from(this.communityPosts.values()).filter(post => 
      post.groupId === groupId || post.visibility === "public"
    );
  }

  async getUserPosts(userId: string): Promise<CommunityPost[]> {
    return Array.from(this.communityPosts.values()).filter(post => post.userId === userId);
  }

  async getFeedPosts(userId: string): Promise<CommunityPost[]> {
    // Get user's groups
    const userGroups = await this.getUserGroups(userId);
    const userGroupIds = userGroups.map(group => group.id);
    
    // Return posts from user's groups or public posts
    return Array.from(this.communityPosts.values()).filter(post => 
      post.visibility === "public" || 
      (post.groupId && userGroupIds.includes(post.groupId))
    );
  }

  async getAllPosts(): Promise<CommunityPost[]> {
    // Return all public posts sorted by creation date (newest first)
    const posts = Array.from(this.communityPosts.values())
      .filter(post => post.visibility === "public")
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    // Add userName to each post
    const postsWithUserNames = await Promise.all(posts.map(async (post) => {
      const user = post.userId ? await this.getUser(post.userId) : null;
      return {
        ...post,
        userName: user ? (user.firstName || user.email?.split('@')[0] || 'Anonymous') : 'Anonymous'
      };
    }));
    
    return postsWithUserNames;
  }

  async addReaction(reaction: InsertPostReaction): Promise<PostReaction> {
    const id = randomUUID();
    const postReaction: PostReaction = {
      ...reaction,
      id,
      createdAt: new Date(),
      postId: reaction.postId || null,
      userId: reaction.userId || null
    };
    this.postReactions.set(id, postReaction);
    return postReaction;
  }

  async removeReaction(postId: string, userId: string): Promise<boolean> {
    const reactionsArray = Array.from(this.postReactions.entries());
    for (const [id, reaction] of reactionsArray) {
      if (reaction.postId === postId && reaction.userId === userId) {
        this.postReactions.delete(id);
        return true;
      }
    }
    return false;
  }

  async getPostReactions(postId: string): Promise<PostReaction[]> {
    return Array.from(this.postReactions.values()).filter(reaction => reaction.postId === postId);
  }
}

export const storage = new MemStorage();
