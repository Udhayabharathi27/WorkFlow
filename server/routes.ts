import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSchema, insertJobSchema, insertRemarkSchema, insertTimeEntrySchema } from "@shared/schema";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable must be set");
}

const JWT_SECRET = process.env.SESSION_SECRET;

// Middleware to verify JWT token
interface AuthRequest extends Request {
  userId?: string;
}

async function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.authToken;
    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // ============ Authentication Routes ============
  
  // Register new user
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if username already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Generate JWT token and set httpOnly cookie
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      res.cookie("authToken", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.json({ 
        user: { id: user.id, username: user.username, name: user.name, role: user.role },
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(400).json({ error: "Registration failed" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;

      // Find user
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Generate JWT token and set httpOnly cookie
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: "7d" });

      res.cookie("authToken", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.json({ 
        user: { id: user.id, username: user.username, name: user.name, role: user.role },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Login failed" });
    }
  });

  // Get current user
  app.get("/api/auth/me", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.userId!);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ id: user.id, username: user.username, name: user.name, role: user.role });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Logout
  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie("authToken");
    res.status(204).send();
  });

  // ============ Job Routes ============

  // Get all jobs with optional search and filter
  app.get("/api/jobs", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { search, stage } = req.query;
      
      // Get current user to check role
      const currentUser = await storage.getUser(req.userId!);
      
      // Non-admin users can only see jobs assigned to them
      const userId = currentUser?.role === "admin" ? undefined : req.userId;
      
      const jobs = await storage.searchJobs(
        search as string | undefined,
        stage as string | undefined,
        userId
      );
      res.json(jobs);
    } catch (error) {
      console.error("Get jobs error:", error);
      res.status(500).json({ error: "Failed to fetch jobs" });
    }
  });

  // Get single job with details
  app.get("/api/jobs/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const job = await storage.getJobWithDetails(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      // Non-admin users can only access jobs assigned to them
      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to access this job" });
      }

      res.json(job);
    } catch (error) {
      console.error("Get job error:", error);
      res.status(500).json({ error: "Failed to fetch job" });
    }
  });

  // Create new job
  app.post("/api/jobs", authMiddleware, async (req: AuthRequest, res) => {
    try {
      // Only admins can create jobs
      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin") {
        return res.status(403).json({ error: "Only administrators can create jobs" });
      }

      const jobData = insertJobSchema.parse(req.body);
      const job = await storage.createJob(jobData);
      res.status(201).json(job);
    } catch (error) {
      console.error("Create job error:", error);
      res.status(400).json({ error: "Failed to create job" });
    }
  });

  // Update job
  app.patch("/api/jobs/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      // Verify job exists and user has access to it
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to update this job" });
      }

      const updateData = insertJobSchema.partial().parse(req.body);

      // Non-admins cannot change the assignee
      if (currentUser?.role !== "admin" && updateData.assigneeId && updateData.assigneeId !== req.userId) {
        return res.status(403).json({ error: "Only administrators can reassign jobs" });
      }

      const updatedJob = await storage.updateJob(req.params.id, updateData);
      res.json(updatedJob);
    } catch (error) {
      console.error("Update job error:", error);
      res.status(400).json({ error: "Failed to update job" });
    }
  });

  // Delete job
  app.delete("/api/jobs/:id", authMiddleware, async (req: AuthRequest, res) => {
    try {
      // Verify job exists and user has access to it
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to delete this job" });
      }

      await storage.deleteJob(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Delete job error:", error);
      res.status(500).json({ error: "Failed to delete job" });
    }
  });

  // Move job to next stage
  app.post("/api/jobs/:id/next-stage", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const job = await storage.getJob(req.params.id);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      // Verify user has access to update this job
      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to update this job" });
      }

      const stageOrder = ["assignment", "editing", "qc", "proofreading"];
      const currentIndex = stageOrder.indexOf(job.stage);
      
      if (currentIndex === -1 || currentIndex === stageOrder.length - 1) {
        return res.status(400).json({ error: "Cannot advance to next stage" });
      }

      const nextStage = stageOrder[currentIndex + 1];
      const updatedJob = await storage.updateJob(req.params.id, { stage: nextStage });
      
      res.json(updatedJob);
    } catch (error) {
      console.error("Next stage error:", error);
      res.status(500).json({ error: "Failed to advance stage" });
    }
  });

  // ============ Remark Routes ============

  // Get remarks for a job
  app.get("/api/jobs/:jobId/remarks", authMiddleware, async (req: AuthRequest, res) => {
    try {
      // Check if user has access to this job
      const job = await storage.getJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to access this job" });
      }

      const remarks = await storage.getRemarksByJobId(req.params.jobId);
      res.json(remarks);
    } catch (error) {
      console.error("Get remarks error:", error);
      res.status(500).json({ error: "Failed to fetch remarks" });
    }
  });

  // Add remark to job
  app.post("/api/jobs/:jobId/remarks", authMiddleware, async (req: AuthRequest, res) => {
    try {
      // Verify job exists and user has access to it
      const job = await storage.getJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to add remarks to this job" });
      }

      const remarkData = insertRemarkSchema.parse({
        jobId: req.params.jobId,
        userId: req.userId,
        content: req.body.content,
      });
      
      const remark = await storage.createRemark(remarkData);
      res.status(201).json(remark);
    } catch (error) {
      console.error("Create remark error:", error);
      res.status(400).json({ error: "Failed to create remark" });
    }
  });

  // ============ User Routes ============

  // Get all users (for assignee dropdowns)
  app.get("/api/users", authMiddleware, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      // Don't send passwords to frontend
      const safeUsers = users.map(({ password, ...user }) => user);
      res.json(safeUsers);
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  // ============ Time Entry Routes ============

  // Get time entries for current user
  app.get("/api/time-entries", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { jobId } = req.query;
      const entries = await storage.getTimeEntriesByUser(
        req.userId!,
        jobId as string | undefined
      );
      res.json(entries);
    } catch (error) {
      console.error("Get time entries error:", error);
      res.status(500).json({ error: "Failed to fetch time entries" });
    }
  });

  // Get active time entry for current user
  app.get("/api/time-entries/active", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const activeEntry = await storage.getActiveTimeEntry(req.userId!);
      res.json(activeEntry || null);
    } catch (error) {
      console.error("Get active time entry error:", error);
      res.status(500).json({ error: "Failed to fetch active time entry" });
    }
  });

  // Start time tracking
  app.post("/api/time-entries/start", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { jobId } = req.body;
      
      if (!jobId) {
        return res.status(400).json({ error: "Job ID is required" });
      }

      // Verify job exists and user has access to it
      const job = await storage.getJob(jobId);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You can only track time on jobs assigned to you" });
      }

      // Check if user already has an active time entry
      const activeEntry = await storage.getActiveTimeEntry(req.userId!);
      if (activeEntry) {
        return res.status(400).json({ 
          error: "You already have an active time entry. Please stop it before starting a new one.",
          activeEntry
        });
      }

      const entry = await storage.startTimeEntry(req.userId!, jobId);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Start time entry error:", error);
      res.status(400).json({ error: "Failed to start time tracking" });
    }
  });

  // Stop time tracking
  app.post("/api/time-entries/:id/stop", authMiddleware, async (req: AuthRequest, res) => {
    try {
      const { notes } = req.body;
      
      // First, get the time entry to verify ownership
      const timeEntry = await storage.getTimeEntryById(req.params.id);
      if (!timeEntry) {
        return res.status(404).json({ error: "Time entry not found" });
      }

      // Verify the time entry belongs to the current user
      if (timeEntry.userId !== req.userId) {
        return res.status(403).json({ error: "You can only stop your own time entries" });
      }

      const entry = await storage.stopTimeEntry(req.params.id, notes);
      
      if (!entry) {
        return res.status(400).json({ error: "Time entry already stopped" });
      }

      res.json(entry);
    } catch (error) {
      console.error("Stop time entry error:", error);
      res.status(400).json({ error: "Failed to stop time tracking" });
    }
  });

  // Get time entries for a specific job
  app.get("/api/jobs/:jobId/time-entries", authMiddleware, async (req: AuthRequest, res) => {
    try {
      // Verify user has access to this job
      const job = await storage.getJob(req.params.jobId);
      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      const currentUser = await storage.getUser(req.userId!);
      if (currentUser?.role !== "admin" && job.assigneeId !== req.userId) {
        return res.status(403).json({ error: "You don't have permission to access this job's time entries" });
      }

      const entries = await storage.getTimeEntriesByJob(req.params.jobId);
      res.json(entries);
    } catch (error) {
      console.error("Get job time entries error:", error);
      res.status(500).json({ error: "Failed to fetch time entries for job" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
