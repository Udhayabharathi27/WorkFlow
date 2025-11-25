import { db } from "../db/index";
import { users, jobs, remarks, timeEntries, type User, type InsertUser, type Job, type InsertJob, type Remark, type InsertRemark, type TimeEntry, type InsertTimeEntry } from "@shared/schema";
import { eq, desc, and, or, ilike, sql, isNull } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  createUser(user: InsertUser): Promise<User>;
  
  // Job methods
  getJob(id: string): Promise<Job | undefined>;
  getJobWithDetails(id: string): Promise<any>;
  getAllJobs(): Promise<Job[]>;
  searchJobs(query?: string, stage?: string, userId?: string): Promise<any[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: string, job: Partial<InsertJob>): Promise<Job | undefined>;
  deleteJob(id: string): Promise<boolean>;
  
  // Remark methods
  getRemarksByJobId(jobId: string): Promise<any[]>;
  createRemark(remark: InsertRemark): Promise<Remark>;
  
  // Time Entry methods
  getTimeEntryById(id: string): Promise<TimeEntry | undefined>;
  getTimeEntriesByUser(userId: string, jobId?: string): Promise<any[]>;
  getTimeEntriesByJob(jobId: string): Promise<any[]>;
  getActiveTimeEntry(userId: string): Promise<any | undefined>;
  startTimeEntry(userId: string, jobId: string): Promise<TimeEntry>;
  stopTimeEntry(entryId: string, notes?: string): Promise<TimeEntry | undefined>;
  createTimeEntry(entry: InsertTimeEntry): Promise<TimeEntry>;
}

export class DbStorage implements IStorage {
  // User methods
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  // Job methods
  async getJob(id: string): Promise<Job | undefined> {
    const result = await db.select().from(jobs).where(eq(jobs.id, id)).limit(1);
    return result[0];
  }

  async getJobWithDetails(id: string): Promise<any> {
    const result = await db
      .select({
        id: jobs.id,
        jobNumber: jobs.jobNumber,
        clientName: jobs.clientName,
        description: jobs.description,
        stage: jobs.stage,
        assigneeId: jobs.assigneeId,
        deadline: jobs.deadline,
        createdAt: jobs.createdAt,
        updatedAt: jobs.updatedAt,
        assignee: {
          id: users.id,
          username: users.username,
          name: users.name,
          role: users.role,
        },
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.assigneeId, users.id))
      .where(eq(jobs.id, id))
      .limit(1);
    
    return result[0];
  }

  async getAllJobs(): Promise<Job[]> {
    return await db.select().from(jobs).orderBy(desc(jobs.createdAt));
  }

  async searchJobs(query?: string, stage?: string, userId?: string): Promise<any[]> {
    let conditions = [];
    
    if (query) {
      conditions.push(
        or(
          ilike(jobs.jobNumber, `%${query}%`),
          ilike(jobs.clientName, `%${query}%`),
          ilike(jobs.description, `%${query}%`)
        )
      );
    }
    
    if (stage && stage !== 'all') {
      conditions.push(eq(jobs.stage, stage));
    }
    
    if (userId) {
      conditions.push(eq(jobs.assigneeId, userId));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const result = await db
      .select({
        id: jobs.id,
        jobNumber: jobs.jobNumber,
        clientName: jobs.clientName,
        description: jobs.description,
        stage: jobs.stage,
        assigneeId: jobs.assigneeId,
        deadline: jobs.deadline,
        createdAt: jobs.createdAt,
        updatedAt: jobs.updatedAt,
        assignee: {
          id: users.id,
          username: users.username,
          name: users.name,
          role: users.role,
        },
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.assigneeId, users.id))
      .where(whereClause)
      .orderBy(desc(jobs.createdAt));

    return result;
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const result = await db.insert(jobs).values(insertJob).returning();
    return result[0];
  }

  async updateJob(id: string, updateData: Partial<InsertJob>): Promise<Job | undefined> {
    const result = await db
      .update(jobs)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(jobs.id, id))
      .returning();
    return result[0];
  }

  async deleteJob(id: string): Promise<boolean> {
    const result = await db.delete(jobs).where(eq(jobs.id, id)).returning();
    return result.length > 0;
  }

  // Remark methods
  async getRemarksByJobId(jobId: string): Promise<any[]> {
    const result = await db
      .select({
        id: remarks.id,
        jobId: remarks.jobId,
        userId: remarks.userId,
        content: remarks.content,
        createdAt: remarks.createdAt,
        user: {
          id: users.id,
          username: users.username,
          name: users.name,
          role: users.role,
        },
      })
      .from(remarks)
      .leftJoin(users, eq(remarks.userId, users.id))
      .where(eq(remarks.jobId, jobId))
      .orderBy(remarks.createdAt);

    return result;
  }

  async createRemark(insertRemark: InsertRemark): Promise<Remark> {
    const result = await db.insert(remarks).values(insertRemark).returning();
    return result[0];
  }

  // Time Entry methods
  async getTimeEntryById(id: string): Promise<TimeEntry | undefined> {
    const result = await db
      .select()
      .from(timeEntries)
      .where(eq(timeEntries.id, id))
      .limit(1);
    
    return result[0];
  }

  async getTimeEntriesByUser(userId: string, jobId?: string): Promise<any[]> {
    let conditions = [eq(timeEntries.userId, userId)];
    
    if (jobId) {
      conditions.push(eq(timeEntries.jobId, jobId));
    }

    const result = await db
      .select({
        id: timeEntries.id,
        jobId: timeEntries.jobId,
        userId: timeEntries.userId,
        startTime: timeEntries.startTime,
        endTime: timeEntries.endTime,
        duration: timeEntries.duration,
        notes: timeEntries.notes,
        createdAt: timeEntries.createdAt,
        job: {
          id: jobs.id,
          jobNumber: jobs.jobNumber,
          clientName: jobs.clientName,
          stage: jobs.stage,
        },
        user: {
          id: users.id,
          name: users.name,
          username: users.username,
        },
      })
      .from(timeEntries)
      .leftJoin(jobs, eq(timeEntries.jobId, jobs.id))
      .leftJoin(users, eq(timeEntries.userId, users.id))
      .where(and(...conditions))
      .orderBy(desc(timeEntries.startTime));

    return result;
  }

  async getTimeEntriesByJob(jobId: string): Promise<any[]> {
    const result = await db
      .select({
        id: timeEntries.id,
        jobId: timeEntries.jobId,
        userId: timeEntries.userId,
        startTime: timeEntries.startTime,
        endTime: timeEntries.endTime,
        duration: timeEntries.duration,
        notes: timeEntries.notes,
        createdAt: timeEntries.createdAt,
        user: {
          id: users.id,
          name: users.name,
          username: users.username,
        },
      })
      .from(timeEntries)
      .leftJoin(users, eq(timeEntries.userId, users.id))
      .where(eq(timeEntries.jobId, jobId))
      .orderBy(desc(timeEntries.startTime));

    return result;
  }

  async getActiveTimeEntry(userId: string): Promise<any | undefined> {
    const result = await db
      .select({
        id: timeEntries.id,
        jobId: timeEntries.jobId,
        userId: timeEntries.userId,
        startTime: timeEntries.startTime,
        endTime: timeEntries.endTime,
        duration: timeEntries.duration,
        notes: timeEntries.notes,
        createdAt: timeEntries.createdAt,
        job: {
          id: jobs.id,
          jobNumber: jobs.jobNumber,
          clientName: jobs.clientName,
          stage: jobs.stage,
        },
      })
      .from(timeEntries)
      .leftJoin(jobs, eq(timeEntries.jobId, jobs.id))
      .where(and(
        eq(timeEntries.userId, userId),
        isNull(timeEntries.endTime)
      ))
      .limit(1);

    return result[0];
  }

  async startTimeEntry(userId: string, jobId: string): Promise<TimeEntry> {
    const result = await db
      .insert(timeEntries)
      .values({
        userId,
        jobId,
        startTime: new Date(),
      })
      .returning();
    
    return result[0];
  }

  async stopTimeEntry(entryId: string, notes?: string): Promise<TimeEntry | undefined> {
    const entry = await db
      .select()
      .from(timeEntries)
      .where(eq(timeEntries.id, entryId))
      .limit(1);

    if (!entry[0] || entry[0].endTime) {
      return undefined;
    }

    const endTime = new Date();
    const duration = Math.floor((endTime.getTime() - entry[0].startTime.getTime()) / 1000 / 60);

    const result = await db
      .update(timeEntries)
      .set({
        endTime,
        duration,
        notes: notes || entry[0].notes,
      })
      .where(eq(timeEntries.id, entryId))
      .returning();

    return result[0];
  }

  async createTimeEntry(insertEntry: InsertTimeEntry): Promise<TimeEntry> {
    const result = await db.insert(timeEntries).values(insertEntry).returning();
    return result[0];
  }
}

export const storage = new DbStorage();
