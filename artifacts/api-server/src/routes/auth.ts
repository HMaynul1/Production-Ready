import { Router } from "express";
import { db, securityProfiles } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod/v4";
import { comparePassword, hashPassword, signSession, setSessionCookie, clearSessionCookie, requireAuth } from "../lib/auth.js";
import type { Request, Response } from "express";
import type { SessionPayload } from "../lib/auth.js";

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/auth/login", async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input." });
    return;
  }
  const { email, password } = parsed.data;
  try {
    const users = await db.select().from(securityProfiles).where(eq(securityProfiles.identityEmail, email.toLowerCase())).limit(1);
    if (users.length === 0) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    const user = users[0];
    const valid = await comparePassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    const token = await signSession({
      sub: String(user.profileId),
      email: user.identityEmail,
      role: user.clearanceTier,
      displayName: user.displayName,
    });
    setSessionCookie(res, token);
    res.json({
      user: {
        id: user.profileId,
        email: user.identityEmail,
        displayName: user.displayName,
        role: user.clearanceTier,
      },
    });
  } catch (err) {
    req.log.error({ err }, "Login error");
    res.status(500).json({ error: "Internal server error." });
  }
});

router.post("/auth/logout", (_req: Request, res: Response) => {
  clearSessionCookie(res);
  res.json({ success: true });
});

router.get("/auth/me", requireAuth, async (req: Request, res: Response) => {
  const user = (req as Request & { user?: SessionPayload }).user;
  if (!user) {
    res.status(401).json({ error: "Not authenticated." });
    return;
  }
  res.json({
    id: parseInt(user.sub),
    email: user.email,
    displayName: user.displayName,
    role: user.role,
  });
});

export default router;
