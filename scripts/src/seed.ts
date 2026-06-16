import { db, securityProfiles } from "@workspace/db";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function seed() {
  console.log("Seeding users...");

  const users = [
    {
      identityEmail: "creator@quantumcube.sa",
      displayName: "System Creator",
      clearanceTier: "creator",
      password: "Creator@2024!",
    },
    {
      identityEmail: "submitter@quantumcube.sa",
      displayName: "Field Submitter",
      clearanceTier: "submitter",
      password: "Submit@2024!",
    },
  ];

  for (const u of users) {
    const existing = await db
      .select()
      .from(securityProfiles)
      .where(eq(securityProfiles.identityEmail, u.identityEmail))
      .limit(1);
    if (existing.length > 0) {
      console.log(`  [skip] ${u.identityEmail} already exists`);
      continue;
    }
    const passwordHash = await bcrypt.hash(u.password, 12);
    await db.insert(securityProfiles).values({
      identityEmail: u.identityEmail,
      displayName: u.displayName,
      clearanceTier: u.clearanceTier,
      passwordHash,
    });
    console.log(`  [ok] Created ${u.clearanceTier}: ${u.identityEmail} / ${u.password}`);
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
