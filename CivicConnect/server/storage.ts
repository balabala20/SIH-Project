import { type User, type InsertUser, type Issue, type InsertIssue, type Comment, type InsertComment, type Vote, type Notification } from "@shared/schema";
import { randomUUID } from "crypto";
import session from "express-session";
import createMemoryStore from "memorystore";
import { hashPassword } from "./utils/password";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  getAllStaff(): Promise<User[]>;

  // Issue methods
  getIssue(id: string): Promise<Issue | undefined>;
  getIssues(filters?: { status?: string; category?: string; assignedTo?: string }): Promise<Issue[]>;
  createIssue(issue: InsertIssue & { reportedBy: string }): Promise<Issue>;
  updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined>;
  deleteIssue(id: string): Promise<boolean>;

  // Comment methods
  getCommentsByIssue(issueId: string): Promise<Comment[]>;
  createComment(comment: InsertComment & { userId: string }): Promise<Comment>;

  // Vote methods
  getVotesByIssue(issueId: string): Promise<Vote[]>;
  createVote(issueId: string, userId: string): Promise<Vote>;
  deleteVote(issueId: string, userId: string): Promise<boolean>;
  hasUserVoted(issueId: string, userId: string): Promise<boolean>;

  // Notification methods
  getNotificationsByUser(userId: string): Promise<Notification[]>;
  createNotification(notification: { userId: string; title: string; message: string; type: string; relatedIssueId?: string }): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<boolean>;

  sessionStore: any;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private issues: Map<string, Issue>;
  private comments: Map<string, Comment>;
  private votes: Map<string, Vote>;
  private notifications: Map<string, Notification>;
  public sessionStore: any;

  constructor() {
    this.users = new Map();
    this.issues = new Map();
    this.comments = new Map();
    this.votes = new Map();
    this.notifications = new Map();
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000,
    });

    // Create default admin user
    this.createDefaultUsers();
  }

  private async createDefaultUsers() {
    const adminId = randomUUID();
    const admin: User = {
      id: adminId,
      username: "admin",
      email: "admin@civic-sphere.com",
      password: await hashPassword("admin"),
      fullName: "System Administrator",
      phone: "+1234567890",
      role: "admin",
      createdAt: new Date(),
      isActive: true,
    };
    this.users.set(adminId, admin);

    // Create sample staff user
    const staffId = randomUUID();
    const staff: User = {
      id: staffId,
      username: "staff1",
      email: "staff@civic-sphere.com",
      password: await hashPassword("staff"),
      fullName: "John Staff Member",
      phone: "+1234567891",
      role: "staff",
      createdAt: new Date(),
      isActive: true,
    };
    this.users.set(staffId, staff);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      role: insertUser.role || "citizen",
      phone: insertUser.phone || null,
      id, 
      createdAt: new Date(),
      isActive: true,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getAllStaff(): Promise<User[]> {
    return Array.from(this.users.values()).filter(user => user.role === "staff");
  }

  async getIssue(id: string): Promise<Issue | undefined> {
    return this.issues.get(id);
  }

  async getIssues(filters?: { status?: string; category?: string; assignedTo?: string }): Promise<Issue[]> {
    let issues = Array.from(this.issues.values());
    
    if (filters?.status) {
      issues = issues.filter(issue => issue.status === filters.status);
    }
    if (filters?.category) {
      issues = issues.filter(issue => issue.category === filters.category);
    }
    if (filters?.assignedTo) {
      issues = issues.filter(issue => issue.assignedTo === filters.assignedTo);
    }
    
    return issues.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createIssue(issueData: InsertIssue & { reportedBy: string }): Promise<Issue> {
    const id = randomUUID();
    const issue: Issue = {
      ...issueData,
      latitude: issueData.latitude || null,
      longitude: issueData.longitude || null,
      imageUrl: issueData.imageUrl || null,
      id,
      status: "pending",
      votes: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      resolvedAt: null,
      assignedTo: null,
    };
    this.issues.set(id, issue);
    return issue;
  }

  async updateIssue(id: string, updates: Partial<Issue>): Promise<Issue | undefined> {
    const issue = this.issues.get(id);
    if (!issue) return undefined;
    
    const updatedIssue = { 
      ...issue, 
      ...updates, 
      updatedAt: new Date(),
      resolvedAt: updates.status === "resolved" ? new Date() : issue.resolvedAt,
    };
    this.issues.set(id, updatedIssue);
    return updatedIssue;
  }

  async deleteIssue(id: string): Promise<boolean> {
    return this.issues.delete(id);
  }

  async getCommentsByIssue(issueId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter(comment => comment.issueId === issueId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createComment(commentData: InsertComment & { userId: string }): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = {
      ...commentData,
      id,
      createdAt: new Date(),
    };
    this.comments.set(id, comment);
    return comment;
  }

  async getVotesByIssue(issueId: string): Promise<Vote[]> {
    return Array.from(this.votes.values()).filter(vote => vote.issueId === issueId);
  }

  async createVote(issueId: string, userId: string): Promise<Vote> {
    const id = randomUUID();
    const vote: Vote = {
      id,
      issueId,
      userId,
      createdAt: new Date(),
    };
    this.votes.set(id, vote);
    
    // Update issue vote count
    const issue = this.issues.get(issueId);
    if (issue) {
      issue.votes += 1;
      this.issues.set(issueId, issue);
    }
    
    return vote;
  }

  async deleteVote(issueId: string, userId: string): Promise<boolean> {
    const vote = Array.from(this.votes.values()).find(
      v => v.issueId === issueId && v.userId === userId
    );
    
    if (!vote) return false;
    
    this.votes.delete(vote.id);
    
    // Update issue vote count
    const issue = this.issues.get(issueId);
    if (issue && issue.votes > 0) {
      issue.votes -= 1;
      this.issues.set(issueId, issue);
    }
    
    return true;
  }

  async hasUserVoted(issueId: string, userId: string): Promise<boolean> {
    return Array.from(this.votes.values()).some(
      vote => vote.issueId === issueId && vote.userId === userId
    );
  }

  async getNotificationsByUser(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createNotification(notificationData: { userId: string; title: string; message: string; type: string; relatedIssueId?: string }): Promise<Notification> {
    const id = randomUUID();
    const notification: Notification = {
      ...notificationData,
      relatedIssueId: notificationData.relatedIssueId || null,
      id,
      isRead: false,
      createdAt: new Date(),
    };
    this.notifications.set(id, notification);
    return notification;
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const notification = this.notifications.get(id);
    if (!notification) return false;
    
    notification.isRead = true;
    this.notifications.set(id, notification);
    return true;
  }
}

export const storage = new MemStorage();
