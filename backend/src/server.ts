import "./config/runtime";
import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { startJobQueue, startJobSweep, stopJobQueue } from "./workers/job-queue";

const main = async () => {
  // Start the queue before accepting traffic: an upload must never race
  // against queue setup.
  await startJobQueue();
  startJobSweep();

  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT }, "Note2Mind API server started");
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, "Stopping Note2Mind API server");
    server.close();

    await stopJobQueue().catch((error) => {
      logger.error({ err: error }, "Failed to stop the job queue cleanly");
    });

    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
};

void main().catch((error) => {
  logger.error({ err: error }, "Failed to start Note2Mind API server");
  process.exit(1);
});
