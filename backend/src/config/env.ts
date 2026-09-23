import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  FRONTEND_ORIGIN: z.string().url().default("http://localhost:3000"),
  // Pooled connection used by Prisma for application queries.
  DATABASE_URL: z.string().min(1),
  // Direct (non-pooled) connection used by Prisma migrations and by pg-boss,
  // which needs session-level locking that PgBouncer transaction pooling breaks.
  DIRECT_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),
  // Keep above Neon's 5 minute scale-to-zero window so the database can suspend.
  JOB_SWEEP_INTERVAL_MINUTES: z.coerce.number().int().min(6).default(10),
  // S3-compatible object storage. These names are provider-neutral on purpose:
  // the values below come from Cloudflare R2, not AWS.
  // Endpoint example: https://<account-id>.r2.cloudflarestorage.com
  S3_ENDPOINT: z.string().url(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: z.string().min(1),
  S3_SECRET_ACCESS_KEY: z.string().min(1),
  GEMINI_API_KEY: z.string().min(1),
  GEMINI_DEFAULT_MODEL: z.string().default("gemini-2.5-flash"),
  GEMINI_STRONG_MODEL: z.string().default("gemini-2.5-pro"),
  MAX_TXT_BYTES: z.coerce.number().int().positive().default(2 * 1024 * 1024),
  MAX_DOCUMENT_BYTES: z.coerce.number().int().positive().default(20 * 1024 * 1024)
});

export const env = envSchema.parse(process.env);
