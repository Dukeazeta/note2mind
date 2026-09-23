/* ================================================================
   Note2Mind — Document job queue (pg-boss)

   Replaces BullMQ + Redis. Jobs live in the same PostgreSQL
   database as everything else, so there is no Redis to run and no
   second hosted service to pay for.

   Jobs are drained ON DEMAND, never by continuous polling:

     1. An upload enqueues a job and immediately kicks off a drain.
     2. A slow safety sweep picks up retries and jobs orphaned by a
        crashed process, and fails documents that can never finish.

   Why this matters: Neon's free plan suspends a compute after 5
   minutes without queries, and its monthly allowance is 100
   CU-hours (roughly 400 hours awake). A worker polling every couple
   of seconds would keep the database awake around the clock and
   exhaust that allowance in about 16 days. The sweep interval is
   therefore kept above the 5 minute suspend window, and the poll
   interval is deliberately long.
   ================================================================ */

// `resolution-mode` tells TypeScript to resolve pg-boss as the ESM module it
// is, even though this file compiles to CommonJS.
import type { PgBoss as PgBossInstance } from "pg-boss" with { "resolution-mode": "import" };
import { env } from "../config/env";
import { logger } from "../config/logger";
import { prisma } from "../config/prisma";
import { processDocument } from "./document-processor";

export const DOCUMENT_PROCESSING_QUEUE = "document-processing";

export type ProcessDocumentJobData = {
  documentId: string;
  jobId: string;
};

/** Keep the sweep above Neon's 5 minute scale-to-zero window. */
const MIN_SWEEP_INTERVAL_MINUTES = 6;

/** A non-terminal document older than this is treated as dead. */
const STALE_DOCUMENT_MINUTES = 30;

/** Upper bound on jobs handled by a single drain, so it always returns. */
const MAX_JOBS_PER_DRAIN = 25;

/** Matches the previous BullMQ setup: 3 attempts, exponential backoff. */
const QUEUE_OPTIONS = {
  expireInSeconds: 900,
  retryLimit: 3,
  retryDelay: 60,
  retryBackoff: true,
  // Bound how long finished and abandoned job rows linger in Postgres.
  retentionSeconds: 60 * 60 * 24 * 7,
  deleteAfterSeconds: 60 * 60 * 24 * 7
};

let bossInstance: PgBossInstance | null = null;
let started = false;
let draining = false;
let sweepTimer: NodeJS.Timeout | null = null;

/**
 * pg-boss is published as ESM only, so this CommonJS build loads it with a
 * dynamic import instead of a top-level require. Node caches the module and
 * the instance is cached here, so the process still owns exactly one queue.
 *
 * pg-boss also keeps a long-lived pool, which is why it uses the direct
 * connection: PgBouncer in transaction mode breaks the session-level locking
 * it relies on. That is why this is DIRECT_URL and not DATABASE_URL.
 */
const getBoss = async (): Promise<PgBossInstance> => {
  if (bossInstance) return bossInstance;

  const { PgBoss, events } = await import("pg-boss");

  const instance = new PgBoss({
    connectionString: env.DIRECT_URL,
    max: 3
  });

  instance.on(events.error, (error: unknown) => {
    logger.error({ err: error }, "Job queue error");
  });

  bossInstance = instance;
  return instance;
};

export const startJobQueue = async () => {
  if (started) return;

  const boss = await getBoss();
  await boss.start();

  const existing = await boss.getQueue(DOCUMENT_PROCESSING_QUEUE);
  if (!existing) {
    await boss.createQueue(DOCUMENT_PROCESSING_QUEUE, QUEUE_OPTIONS);
  }

  started = true;
  logger.info({ queue: DOCUMENT_PROCESSING_QUEUE }, "Job queue started");
};

export const stopJobQueue = async () => {
  if (sweepTimer) {
    clearInterval(sweepTimer);
    sweepTimer = null;
  }

  if (!started) return;

  const boss = bossInstance;
  if (!boss) return;

  await boss.stop();
  started = false;
  logger.info("Job queue stopped");
};

export const enqueueDocumentJob = async (documentId: string, jobId: string) => {
  const boss = await getBoss();
  const data: ProcessDocumentJobData = { documentId, jobId };
  await boss.send(DOCUMENT_PROCESSING_QUEUE, data);
};

/** Queue row and counts, or null when the queue has not been created yet. */
export const getQueueStatus = async () => {
  const boss = await getBoss();
  return boss.getQueue(DOCUMENT_PROCESSING_QUEUE);
};

/**
 * Processes every job that is ready right now, then returns.
 *
 * Safe to call from several places: pg-boss claims a job before handing
 * it out, so concurrent callers cannot double-process, and the local
 * flag avoids pointless duplicate work inside this process.
 */
export const drainOnce = async () => {
  if (draining) return;
  draining = true;

  try {
    const boss = await getBoss();

    for (let handled = 0; handled < MAX_JOBS_PER_DRAIN; handled += 1) {
      const [job] = await boss.fetch<ProcessDocumentJobData>(DOCUMENT_PROCESSING_QUEUE, { batchSize: 1 });
      if (!job) return;

      try {
        await processDocument(job.data.documentId, job.data.jobId);
        await boss.complete(DOCUMENT_PROCESSING_QUEUE, job.id);
      } catch (error) {
        logger.error(
          { err: error, documentId: job.data.documentId, jobId: job.id },
          "Document job attempt failed"
        );
        await boss.fail(DOCUMENT_PROCESSING_QUEUE, job.id, error as Error);
      }
    }
  } finally {
    draining = false;
  }
};

/**
 * Fails documents whose job never reached a terminal state, so the
 * frontend always stops polling instead of hammering the database.
 *
 * A document can only reach terminal status by being processed, so
 * anything non-terminal that has not been touched for this long is
 * genuinely dead: a live job is bounded by the queue's 15 minute
 * expireInSeconds, well inside this window.
 */
const failStaleDocuments = async () => {
  const cutoff = new Date(Date.now() - STALE_DOCUMENT_MINUTES * 60 * 1000);

  const stalled = await prisma.document.findMany({
    where: {
      status: { in: ["UPLOADED", "EXTRACTING_TEXT", "PROCESSING_AI"] },
      updatedAt: { lt: cutoff }
    },
    select: { id: true }
  });

  for (const document of stalled) {
    const message = "Processing timed out.";
    const completedAt = new Date();

    await prisma.$transaction([
      prisma.document.update({
        where: { id: document.id },
        data: { status: "FAILED", errorMessage: message }
      }),
      prisma.processingJob.updateMany({
        where: { documentId: document.id, completedAt: null },
        data: {
          status: "FAILED",
          currentStep: "FAILED",
          errorMessage: message,
          completedAt
        }
      })
    ]);

    logger.warn({ documentId: document.id }, "Marked stalled document as failed");
  }
};

/** Runs one sweep now. Exported so it can be triggered manually. */
export const runJobSweep = async () => {
  await drainOnce();
  await failStaleDocuments();
};

/**
 * Fire-and-forget drain for the request path: a caller enqueues a job
 * and returns its HTTP response immediately while processing continues
 * in the background. Any leftover work is picked up by the sweep.
 */
export const triggerDrain = () => {
  void drainOnce().catch((error) => {
    logger.error({ err: error }, "Document drain failed");
  });
};

export const startJobSweep = () => {
  if (sweepTimer) return;

  const intervalMinutes = Math.max(env.JOB_SWEEP_INTERVAL_MINUTES, MIN_SWEEP_INTERVAL_MINUTES);

  sweepTimer = setInterval(() => {
    void runJobSweep().catch((error) => {
      logger.error({ err: error }, "Job sweep failed");
    });
  }, intervalMinutes * 60 * 1000);

  // The HTTP server keeps the process alive; the timer should not on its own.
  sweepTimer.unref();

  logger.info({ intervalMinutes }, "Job sweep scheduled");
};
