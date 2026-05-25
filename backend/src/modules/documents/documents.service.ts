import { JobStatus, JobType } from "@prisma/client";
import path from "node:path";
import { prisma } from "../../config/prisma";
import { env } from "../../config/env";
import { AppError } from "../../common/errors/app-error";
import { s3Service } from "../../services/storage/s3.service";
import { documentProcessingQueue } from "../../workers/queues";

const safeTitleFromFile = (name: string) => path.basename(name, path.extname(name)).slice(0, 180);

export const documentsService = {
  async upload(input: { userId: string; title?: string; file: Express.Multer.File }) {
    if (input.file.mimetype === "text/plain" && input.file.size > env.MAX_TXT_BYTES) {
      throw new AppError(400, "FILE_TOO_LARGE", "Text files must be 2 MB or smaller.");
    }

    const key = s3Service.makeDocumentKey(input.userId, input.file.originalname);
    await s3Service.uploadBuffer({
      key,
      body: input.file.buffer,
      contentType: input.file.mimetype
    });

    const document = await prisma.document.create({
      data: {
        userId: input.userId,
        title: input.title ?? safeTitleFromFile(input.file.originalname),
        originalName: input.file.originalname,
        mimeType: input.file.mimetype,
        fileSize: input.file.size,
        storageKey: key,
        jobs: {
          create: {
            type: JobType.PROCESS_DOCUMENT,
            status: JobStatus.PENDING,
            progress: 0,
            currentStep: "QUEUED"
          }
        }
      },
      include: { jobs: { orderBy: { createdAt: "desc" }, take: 1 } }
    });

    const job = document.jobs[0];
    await documentProcessingQueue.add("process-document", { documentId: document.id }, { jobId: job.id });

    return { document, job };
  },

  async list(userId: string) {
    return prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        status: true,
        errorMessage: true,
        createdAt: true,
        updatedAt: true
      }
    });
  },

  async getOwned(userId: string, documentId: string) {
    const document = await prisma.document.findFirst({
      where: { id: documentId, userId }
    });
    if (!document) throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found.");
    return document;
  },

  async getStatus(userId: string, documentId: string) {
    await this.getOwned(userId, documentId);
    const job = await prisma.processingJob.findFirst({
      where: { documentId },
      orderBy: { createdAt: "desc" }
    });
    const document = await prisma.document.findUniqueOrThrow({ where: { id: documentId } });
    return {
      documentId,
      status: document.status,
      progress: job?.progress ?? (document.status === "COMPLETED" ? 100 : 0),
      currentStep: job?.currentStep ?? null,
      errorMessage: document.errorMessage ?? job?.errorMessage ?? null
    };
  },

  async reprocess(userId: string, documentId: string) {
    await this.getOwned(userId, documentId);
    const job = await prisma.processingJob.create({
      data: {
        documentId,
        type: JobType.PROCESS_DOCUMENT,
        status: JobStatus.PENDING,
        progress: 0,
        currentStep: "QUEUED"
      }
    });

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "UPLOADED", errorMessage: null }
    });

    await documentProcessingQueue.add("process-document", { documentId }, { jobId: job.id });
    return job;
  },

  async delete(userId: string, documentId: string) {
    const document = await this.getOwned(userId, documentId);
    await prisma.document.delete({ where: { id: document.id } });
    await s3Service.deleteObject(document.storageKey).catch(() => undefined);
  },

  async getMindMap(userId: string, documentId: string) {
    await this.getOwned(userId, documentId);
    const mindMap = await prisma.mindMap.findUnique({ where: { documentId } });
    if (!mindMap) throw new AppError(404, "MINDMAP_NOT_FOUND", "Mind map is not ready yet.");
    return mindMap;
  },

  async getSummary(userId: string, documentId: string) {
    await this.getOwned(userId, documentId);
    const summary = await prisma.summary.findUnique({ where: { documentId } });
    if (!summary) throw new AppError(404, "SUMMARY_NOT_FOUND", "Summary is not ready yet.");
    return summary;
  },

  async getFlashcards(userId: string, documentId: string) {
    await this.getOwned(userId, documentId);
    return prisma.flashcard.findMany({ where: { documentId }, orderBy: { createdAt: "asc" } });
  },

  async getQuizzes(userId: string, documentId: string) {
    await this.getOwned(userId, documentId);
    return prisma.quiz.findMany({
      where: { documentId },
      include: { questions: { orderBy: { createdAt: "asc" } } },
      orderBy: { createdAt: "desc" }
    });
  }
};
