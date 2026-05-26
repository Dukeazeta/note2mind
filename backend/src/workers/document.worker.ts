import "../config/runtime";
import { Worker } from "bullmq";
import { logger } from "../config/logger";
import { redisConnection } from "../config/redis";
import { DOCUMENT_PROCESSING_QUEUE, type ProcessDocumentJobData } from "./queues";
import { processDocument } from "./document-processor";

const worker = new Worker<ProcessDocumentJobData>(
  DOCUMENT_PROCESSING_QUEUE,
  async (job) => {
    await processDocument(job.data.documentId, job.id ?? "");
  },
  {
    connection: redisConnection,
    concurrency: 2
  }
);

worker.on("completed", (job) => {
  logger.info({ jobId: job.id, documentId: job.data.documentId }, "Document job completed");
});

worker.on("failed", (job, error) => {
  logger.error({ err: error, jobId: job?.id, documentId: job?.data.documentId }, "Document job failed");
});

const shutdown = async () => {
  logger.info("Stopping document worker");
  await worker.close();
  await redisConnection.quit();
  process.exit(0);
};

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

logger.info("Document worker started");
