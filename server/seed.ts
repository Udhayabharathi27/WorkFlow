import { db } from "../db/index";
import { users, jobs } from "@shared/schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  try {
    // Create demo user
    const hashedPassword = await bcrypt.hash("demo123", 10);
    
    const [demoUser] = await db.insert(users).values({
      username: "demo",
      password: hashedPassword,
      name: "Demo User",
      role: "admin",
    }).returning();

    const [transcriber] = await db.insert(users).values({
      username: "jdoe",
      password: await bcrypt.hash("password", 10),
      name: "John Doe",
      role: "transcriber",
    }).returning();

    const [editor] = await db.insert(users).values({
      username: "asmith",
      password: await bcrypt.hash("password", 10),
      name: "Alice Smith",
      role: "editor",
    }).returning();

    const [qc] = await db.insert(users).values({
      username: "bwilson",
      password: await bcrypt.hash("password", 10),
      name: "Bob Wilson",
      role: "qc",
    }).returning();

    console.log("Created users:", [demoUser, transcriber, editor, qc].map(u => u.username));

    // Create sample jobs
    const sampleJobs = [
      {
        jobNumber: "TRN-2024-001",
        clientName: "Smith & Associates",
        description: "Deposition transcript for case #45231",
        stage: "assignment",
        assigneeId: transcriber.id,
        deadline: new Date("2024-12-15"),
      },
      {
        jobNumber: "TRN-2024-002",
        clientName: "Johnson Legal Group",
        description: "Court hearing transcript - family law case",
        stage: "editing",
        assigneeId: editor.id,
        deadline: new Date("2024-12-18"),
      },
      {
        jobNumber: "TRN-2024-003",
        clientName: "Williams & Partners",
        description: "Arbitration proceedings transcript",
        stage: "qc",
        assigneeId: qc.id,
        deadline: new Date("2024-12-20"),
      },
      {
        jobNumber: "TRN-2024-004",
        clientName: "Davis Law Firm",
        description: "Mediation session transcript",
        stage: "proofreading",
        assigneeId: transcriber.id,
        deadline: new Date("2024-12-22"),
      },
      {
        jobNumber: "TRN-2024-005",
        clientName: "Roberts & Co",
        description: "Discovery deposition - medical malpractice",
        stage: "assignment",
        assigneeId: transcriber.id,
        deadline: new Date("2024-12-25"),
      },
    ];

    await db.insert(jobs).values(sampleJobs);

    console.log("Created sample jobs");
    console.log("\n✅ Database seeded successfully!");
    console.log("\nDemo login credentials:");
    console.log("Username: demo");
    console.log("Password: demo123\n");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }

  process.exit(0);
}

seed();
