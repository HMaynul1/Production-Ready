// ============================================================
// Quantum Cube v3 — Cloudinary Backend Configuration
// CLOUDINARY_API_SECRET is server-only.
// ============================================================

import { v2 as cloudinary } from "cloudinary";

const requiredVars = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

for (const v of requiredVars) {
  if (!process.env[v]) {
    throw new Error(
      `${v} is missing. Set it in .env.local or Vercel environment variables.`
    );
  }
}

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure:     true,
});

export default cloudinary;

/**
 * Upload a Buffer to Cloudinary and return the result.
 * @param {Buffer} buffer
 * @param {object} opts - optional Cloudinary upload options
 */
export function uploadBuffer(buffer, opts = {}) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder:        "quantum-cube/vouchers",
        resource_type: "image",
        ...opts,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
}
