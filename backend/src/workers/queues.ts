import { Queue } from "bullmq";
import { redisConnection } from "../config/redis";

export const DOCUMENT_PROCESSING_QUEUE = "document-processing";

export type ProcessDocumentJobData = {
  documentId: string;
};

export const documentProcessingQueue = new Queue<ProcessDocumentJobData>(DOCUMENT_PROCESSING_QUEUE, {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { age: 60 * 60 * 24 },
    removeOnFail: { age: 60 * 60 * 24 * 7 }
  }
});
