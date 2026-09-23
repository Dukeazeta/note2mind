/* ================================================================
   Note2Mind — Setup preflight

   Verifies that this machine can reach every service the backend
   depends on, before you try to run the app.

   Run it with: pnpm check:setup

   Each service is reported independently, so a half-filled .env
   still tells you which parts are already working. Nothing is left
   behind: the queue check creates no jobs, and the storage check
   removes the object it writes.
   ================================================================ */

import { randomUUID } from "node:crypto";
import { env } from "../config/env";
import { prisma } from "../config/prisma";
import { s3Service } from "../services/storage/s3.service";
import { getQueueStatus, startJobQueue, stopJobQueue } from "../workers/job-queue";

/** Matches the placeholders that ship in .env. */
const PLACEHOLDER = /REPLACE_|replace-me|your-account-id/i;

type EnvKey = keyof typeof env;

let failures = 0;
const skipped = new Set<EnvKey>();

const isPlaceholder = (key: EnvKey) => {
  const value = env[key];
  return typeof value === "string" && PLACEHOLDER.test(value);
};

const unfinished = (keys: EnvKey[]) => keys.filter(isPlaceholder);

const pass = (label: string, detail = "") => {
  console.log(`  [ OK ] ${label}${detail ? ` — ${detail}` : ""}`);
};

const skip = (label: string, keys: EnvKey[]) => {
  keys.forEach((key) => skipped.add(key));
  console.log(`  [SKIP] ${label} — still needs ${keys.join(", ")}`);
};

const run = async (label: string, check: () => Promise<void>) => {
  try {
    await check();
  } catch (error) {
    failures += 1;
    console.log(`  [FAIL] ${label}`);
    console.log(`         ${error instanceof Error ? error.message : String(error)}`);
  }
};

const checkDatabase = async () => {
  await prisma.$queryRaw`SELECT 1`;

  const rows = await prisma.$queryRaw<Array<{ count: number }>>`
    SELECT COUNT(*)::int AS count
    FROM information_schema.tables
    WHERE table_schema = 'public'
  `;

  const count = Number(rows[0]?.count ?? 0);
  if (count === 0) {
    throw new Error("Connected, but the public schema is empty. Run `pnpm prisma:deploy` first.");
  }

  pass("PostgreSQL reachable", `${count} tables in the public schema`);
};

const checkQueue = async () => {
  await startJobQueue();

  const queue = await getQueueStatus();
  if (!queue) throw new Error("pg-boss started but the document queue is missing.");

  pass("pg-boss ready", `queue "${queue.name}" exists`);
};

const checkStorage = async () => {
  const key = `_preflight/${randomUUID()}.txt`;
  const body = Buffer.from("note2mind preflight");

  try {
    await s3Service.uploadBuffer({ key, body, contentType: "text/plain" });

    const downloaded = await s3Service.downloadBuffer(key);
    if (!downloaded.equals(body)) {
      throw new Error("Uploaded object did not read back with the same contents.");
    }

    await s3Service.deleteObject(key);
    pass("R2 reachable", `${env.S3_BUCKET} accepted a write, read, and delete`);
  } catch (error) {
    // Leave no trace of a half-finished check.
    await s3Service.deleteObject(key).catch(() => undefined);
    throw error;
  }
};

const main = async () => {
  console.log("\nNote2Mind setup check\n");

  const databaseMissing = unfinished(["DATABASE_URL", "DIRECT_URL"]);
  if (databaseMissing.length > 0) {
    skip("PostgreSQL reachable", databaseMissing);
  } else {
    await run("PostgreSQL reachable", checkDatabase);
  }

  const queueMissing = unfinished(["DIRECT_URL"]);
  if (queueMissing.length > 0) {
    skip("pg-boss ready", queueMissing);
  } else {
    await run("pg-boss ready", checkQueue);
  }

  const storageMissing = unfinished([
    "S3_ENDPOINT",
    "S3_BUCKET",
    "S3_ACCESS_KEY_ID",
    "S3_SECRET_ACCESS_KEY"
  ]);
  if (storageMissing.length > 0) {
    skip("R2 reachable", storageMissing);
  } else {
    await run("R2 reachable", checkStorage);
  }

  await stopJobQueue().catch(() => undefined);
  await prisma.$disconnect().catch(() => undefined);

  if (failures > 0) {
    console.log(`\n${failures} check(s) failed.\n`);
    process.exitCode = 1;
    return;
  }

  if (skipped.size > 0) {
    console.log(`\nConfigured services are reachable. Still to fill in: ${[...skipped].join(", ")}.\n`);
    return;
  }

  console.log("\nEverything is in place. Start the backend with `pnpm dev:backend`.\n");
};

void main().catch((error) => {
  console.error("\nSetup check crashed:", error instanceof Error ? error.message : error, "\n");
  process.exitCode = 1;
});
