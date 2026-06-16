import { Router } from "express";
import { db, securityProfiles } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword } from "../lib/auth.js";
import type { Request, Response } from "express";

const router = Router();

router.post("/seed", async (req: Request, res: Response) => {
  if (process.env.NODE_ENV === "production") {
    res.status(403).json({ error: "Forbidden in production." });
    return;
  }
  const users = [
    { email: "creator@quantumcube.sa", name: "System Creator", role: "creator", pwd: "Creator@2024!" },
    { email: "submitter@quantumcube.sa", name: "Field Submitter", role: "submitter", pwd: "Submit@2024!" },
  ];
  const results = [];
  for (const u of users) {
    const existing = await db.select().from(securityProfiles).where(eq(securityProfiles.identityEmail, u.email)).limit(1);
    if (existing.length > 0) { results.push({ email: u.email, status: "skip" }); continue; }
    const passwordHash = await hashPassword(u.pwd);
    await db.insert(securityProfiles).values({ identityEmail: u.email, displayName: u.name, clearanceTier: u.role, passwordHash });
    results.push({ email: u.email, role: u.role, password: u.pwd, status: "created" });
  }
  res.json({ results });
});

export default router;
