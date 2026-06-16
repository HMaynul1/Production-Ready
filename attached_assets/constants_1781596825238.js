// ============================================================
// Quantum Cube v3 — Shared Constants
// ============================================================

export const PRODUCTIVITY = {
  tiles:  12, // sqm per day
  paint:  25,
  gypsum: 15,
};

export const WORK_TYPES = ["tiles", "paint", "gypsum"];
export const ROLES = ["creator", "submitter"];
export const APPROVAL_STATES = ["Pending Approval", "Approved", "Rejected"];

export const EXPENSE_CLASSES = ["Materials", "Logistics", "Payroll", "Equipment", "Other"];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const SESSION_COOKIE = "qc_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
