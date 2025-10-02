import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { insertIssueSchema, insertCommentSchema } from "@shared/schema";
import { classifyIssueFromImage, generateIssueTitle } from "./services/openai";
import multer from "multer";
import { randomUUID } from "crypto";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

function requireAuth(req: any, res: any, next: any) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

function requireRole(roles: string[]) {
  return (req: any, res: any, next: any) => {
    if (!req.isAuthenticated() || !req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Insufficient permissions" });
    }
    next();
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  setupAuth(app);

  // Issues API
  app.get("/api/issues", async (req, res) => {
    try {
      const { status, category, assignedTo } = req.query;
      const issues = await storage.getIssues({
        status: status as string,
        category: category as string,
        assignedTo: assignedTo as string,
      });
      res.json(issues);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issues" });
    }
  });

  app.get("/api/issues/:id", async (req, res) => {
    try {
      const issue = await storage.getIssue(req.params.id);
      if (!issue) {
        return res.status(404).json({ message: "Issue not found" });
      }
      res.json(issue);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch issue" });
    }
  });

  app.post("/api/issues", requireAuth, upload.single("image"), async (req, res) => {
    try {
      let issueData = req.body;
      let imageUrl = "";
      
      // Handle image upload and AI classification
      if (req.file) {
        const base64Image = req.file.buffer.toString('base64');
        imageUrl = `data:${req.file.mimetype};base64,${base64Image}`;
        
        // AI classification if category not provided
        if (!issueData.category) {
          const classification = await classifyIssueFromImage(base64Image);
          issueData.category = classification.category;
          
          // Generate title if not provided
          if (!issueData.title) {
            issueData.title = await generateIssueTitle(issueData.description, classification.category);
          }
        }
      }

      const validatedData = insertIssueSchema.parse({
        ...issueData,
        imageUrl: imageUrl || undefined,
      });

      const issue = await storage.createIssue({
        ...validatedData,
        reportedBy: req.user!.id,
      });

      res.status(201).json(issue);
    } catch (error) {
      console.error("Issue creation error:", error);
      res.status(400).json({ message: "Failed to create issue" });
    }
  });

  app.patch("/api/issues/:id", requireAuth, async (req, res) => {
    try {
      const issue = await storage.getIssue(req.params.id);
      if (!issue) {
        return res.status(404).json({ message: "Issue not found" });
      }

      // Check permissions
      if (req.user!.role === "citizen" && issue.reportedBy !== req.user!.id) {
        return res.status(403).json({ message: "Can only edit your own issues" });
      }

      const updatedIssue = await storage.updateIssue(req.params.id, req.body);
      
      // Create notification for status changes
      if (req.body.status && req.body.status !== issue.status) {
        await storage.createNotification({
          userId: issue.reportedBy,
          title: "Issue Status Updated",
          message: `Your issue "${issue.title}" has been updated to ${req.body.status}`,
          type: "status_update",
          relatedIssueId: issue.id,
        });
      }

      res.json(updatedIssue);
    } catch (error) {
      res.status(400).json({ message: "Failed to update issue" });
    }
  });

  app.delete("/api/issues/:id", requireRole(["admin", "staff"]), async (req, res) => {
    try {
      const deleted = await storage.deleteIssue(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Issue not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete issue" });
    }
  });

  // Comments API
  app.get("/api/issues/:id/comments", async (req, res) => {
    try {
      const comments = await storage.getCommentsByIssue(req.params.id);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post("/api/issues/:id/comments", requireAuth, async (req, res) => {
    try {
      const validatedData = insertCommentSchema.parse({
        ...req.body,
        issueId: req.params.id,
      });

      const comment = await storage.createComment({
        ...validatedData,
        userId: req.user!.id,
      });

      res.status(201).json(comment);
    } catch (error) {
      res.status(400).json({ message: "Failed to create comment" });
    }
  });

  // Votes API
  app.get("/api/issues/:id/votes", async (req, res) => {
    try {
      const votes = await storage.getVotesByIssue(req.params.id);
      res.json(votes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch votes" });
    }
  });

  app.post("/api/issues/:id/vote", requireAuth, async (req, res) => {
    try {
      const hasVoted = await storage.hasUserVoted(req.params.id, req.user!.id);
      if (hasVoted) {
        return res.status(400).json({ message: "Already voted on this issue" });
      }

      const vote = await storage.createVote(req.params.id, req.user!.id);
      res.status(201).json(vote);
    } catch (error) {
      res.status(400).json({ message: "Failed to vote on issue" });
    }
  });

  app.delete("/api/issues/:id/vote", requireAuth, async (req, res) => {
    try {
      const deleted = await storage.deleteVote(req.params.id, req.user!.id);
      if (!deleted) {
        return res.status(404).json({ message: "Vote not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to remove vote" });
    }
  });

  // Notifications API
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getNotificationsByUser(req.user!.id);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", requireAuth, async (req, res) => {
    try {
      const updated = await storage.markNotificationAsRead(req.params.id);
      if (!updated) {
        return res.status(404).json({ message: "Notification not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });

  // Staff management (Admin only)
  app.get("/api/staff", requireRole(["admin"]), async (req, res) => {
    try {
      const staff = await storage.getAllStaff();
      res.json(staff.map(user => ({ ...user, password: undefined })));
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch staff" });
    }
  });

  app.post("/api/staff", requireRole(["admin"]), async (req, res) => {
    try {
      const staff = await storage.createUser({
        ...req.body,
        role: "staff",
        password: await hashPassword(req.body.password),
      });
      res.status(201).json({ ...staff, password: undefined });
    } catch (error) {
      res.status(400).json({ message: "Failed to create staff member" });
    }
  });

  // AI Classification endpoint
  app.post("/api/classify-image", requireAuth, upload.single("image"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No image provided" });
      }

      const base64Image = req.file.buffer.toString('base64');
      const classification = await classifyIssueFromImage(base64Image);
      
      res.json(classification);
    } catch (error) {
      res.status(500).json({ message: "Failed to classify image" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
