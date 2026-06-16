import { Router } from "express";
import { db, assetVouchers, securityProfiles } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod/v4";
import multer from "multer";
import { requireAuth, requireCreator } from "../lib/auth.js";
import { uploadBuffer } from "../lib/cloudinary.js";
import { audit } from "../lib/audit.js";
import type { Request, Response } from "express";
import type { SessionPayload } from "../lib/auth.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

type AuthReq = Request & { user?: SessionPayload };

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

function formatVoucher(v: typeof assetVouchers.$inferSelect & { approverName?: string | null }) {
  return {
    id: v.voucherId,
    imageUrl: v.secureCloudinaryUrl,
    expenseClass: v.expenseClassification,
    amount: parseFloat(String(v.declaredMonetaryAmount)),
    narrative: v.contextualNarrative ?? null,
    approvalState: v.verificationClearanceState,
    estimationId: v.associatedEstimationId ?? null,
    createdAt: v.recordedAt?.toISOString() ?? new Date().toISOString(),
    approvedAt: v.approvalTimestamp?.toISOString() ?? null,
    approvedByName: v.approverName ?? null,
  };
}

router.post("/vouchers/upload", requireAuth, upload.single("file"), async (req: Request, res: Response) => {
  const file = req.file;
  if (!file) { res.status(400).json({ error: "No file provided." }); return; }
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    res.status(400).json({ error: "Only JPEG, PNG and WebP images are allowed." });
    return;
  }
  try {
    const result = await uploadBuffer(file.buffer, { format: "jpg" });
    res.json({ url: result.secure_url, publicId: result.public_id });
  } catch (err) {
    req.log.error({ err }, "voucher upload error");
    res.status(500).json({ error: "Upload failed." });
  }
});

router.get("/vouchers", requireAuth, async (req: Request, res: Response) => {
  try {
    const rows = await db
      .select({ voucher: assetVouchers, approverName: securityProfiles.displayName })
      .from(assetVouchers)
      .leftJoin(securityProfiles, eq(assetVouchers.approvedByUserId, securityProfiles.profileId))
      .orderBy(desc(assetVouchers.recordedAt));
    res.json(rows.map(r => formatVoucher({ ...r.voucher, approverName: r.approverName })));
  } catch (err) {
    req.log.error({ err }, "listVouchers error");
    res.status(500).json({ error: "Internal server error." });
  }
});

const createSchema = z.object({
  imageUrl: z.string().url(),
  expenseClass: z.string().min(1),
  amount: z.number().min(0),
  narrative: z.string().nullable().optional(),
  estimationId: z.number().int().nullable().optional(),
});

router.post("/vouchers", requireAuth, async (req: Request, res: Response) => {
  const user = (req as AuthReq).user!;
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input.", details: parsed.error.issues }); return; }
  const d = parsed.data;
  try {
    const [row] = await db.insert(assetVouchers).values({
      secureCloudinaryUrl: d.imageUrl,
      expenseClassification: d.expenseClass,
      declaredMonetaryAmount: String(d.amount),
      contextualNarrative: d.narrative ?? null,
      associatedEstimationId: d.estimationId ?? null,
      recordedByUserId: parseInt(user.sub),
    }).returning();
    await audit({ actorId: parseInt(user.sub), eventType: "create", entityType: "voucher", entityId: row.voucherId });
    res.status(201).json(formatVoucher(row));
  } catch (err) {
    req.log.error({ err }, "createVoucher error");
    res.status(500).json({ error: "Internal server error." });
  }
});

const approveSchema = z.object({
  action: z.enum(["approve", "reject"]),
  note: z.string().nullable().optional(),
});

router.post("/vouchers/:id/approve", requireCreator, async (req: Request, res: Response) => {
  const user = (req as AuthReq).user!;
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id." }); return; }
  const parsed = approveSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid input." }); return; }
  const newState = parsed.data.action === "approve" ? "Approved" : "Rejected";
  try {
    const [updated] = await db.update(assetVouchers)
      .set({ verificationClearanceState: newState, approvedByUserId: parseInt(user.sub), approvalTimestamp: new Date() })
      .where(eq(assetVouchers.voucherId, id))
      .returning();
    if (!updated) { res.status(404).json({ error: "Not found." }); return; }
    await audit({ actorId: parseInt(user.sub), eventType: parsed.data.action, entityType: "voucher", entityId: id });
    res.json(formatVoucher(updated));
  } catch (err) {
    req.log.error({ err }, "approveVoucher error");
    res.status(500).json({ error: "Internal server error." });
  }
});

export default router;
