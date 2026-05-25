import { AiOperation, JobStatus } from "@prisma/client";
import { prisma } from "../config/prisma";
import { logger } from "../config/logger";
import { env } from "../config/env";
import { AppError } from "../common/errors/app-error";
import { s3Service } from "../services/storage/s3.service";
import { extractionService } from "../services/extraction/extraction.service";
import { geminiService } from "../services/ai/gemini.service";

const setJobState = (jobId: string, data: { status?: JobStatus; progress?: number; currentStep?: string; errorMessage?: string | null }) =>
  prisma.processingJob.update({
    where: { id: jobId },
    data
  });

export const processDocument = async (documentId: string, jobId: string) => {
  const startedAt = new Date();

  await setJobState(jobId, {
    status: JobStatus.RUNNING,
    progress: 5,
    currentStep: "STARTED"
  });

  const document = await prisma.document.findUnique({ where: { id: documentId } });
  if (!document) throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found.");

  try {
    await prisma.document.update({
      where: { id: documentId },
      data: { status: "EXTRACTING_TEXT", errorMessage: null }
    });

    await setJobState(jobId, { progress: 15, currentStep: "DOWNLOADING_FILE" });
    const fileBuffer = await s3Service.downloadBuffer(document.storageKey);

    await setJobState(jobId, { progress: 25, currentStep: "EXTRACTING_TEXT" });
    const extracted = await extractionService.extract({ buffer: fileBuffer, mimeType: document.mimeType });

    await prisma.extractedText.upsert({
      where: { documentId },
      create: { documentId, ...extracted },
      update: extracted
    });

    await prisma.document.update({
      where: { id: documentId },
      data: { status: "PROCESSING_AI" }
    });

    await setJobState(jobId, { progress: 45, currentStep: "GENERATING_STUDY_ASSETS" });
    const model = env.GEMINI_DEFAULT_MODEL;
    const assets = await geminiService.generateStudyAssets({
      title: document.title,
      cleanText: extracted.cleanText,
      model
    });

    await setJobState(jobId, { progress: 80, currentStep: "SAVING_RESULTS" });

    await prisma.$transaction(async (tx) => {
      await tx.flashcard.deleteMany({ where: { documentId } });
      const quizzes = await tx.quiz.findMany({ where: { documentId }, select: { id: true } });
      await tx.quizQuestion.deleteMany({ where: { quizId: { in: quizzes.map((quiz) => quiz.id) } } });
      await tx.quiz.deleteMany({ where: { documentId } });

      await tx.mindMap.upsert({
        where: { documentId },
        create: {
          documentId,
          title: assets.mindMap.title,
          data: { nodes: assets.mindMap.nodes, edges: assets.mindMap.edges },
          model
        },
        update: {
          title: assets.mindMap.title,
          data: { nodes: assets.mindMap.nodes, edges: assets.mindMap.edges },
          model,
          version: { increment: 1 }
        }
      });

      await tx.summary.upsert({
        where: { documentId },
        create: {
          documentId,
          shortSummary: assets.summary.shortSummary,
          longSummary: assets.summary.longSummary,
          keyPoints: assets.summary.keyPoints,
          model
        },
        update: {
          shortSummary: assets.summary.shortSummary,
          longSummary: assets.summary.longSummary,
          keyPoints: assets.summary.keyPoints,
          model
        }
      });

      await tx.flashcard.createMany({
        data: assets.flashcards.map((card) => ({
          documentId,
          question: card.question,
          answer: card.answer,
          difficulty: card.difficulty,
          tags: card.tags,
          model
        }))
      });

      await tx.quiz.create({
        data: {
          documentId,
          title: assets.quiz.title,
          model,
          questions: {
            create: assets.quiz.questions.map((question) => ({
              question: question.question,
              options: question.options,
              correctAnswer: question.correctAnswer,
              explanation: question.explanation,
              difficulty: question.difficulty
            }))
          }
        }
      });

      await tx.aiUsageLog.create({
        data: {
          userId: document.userId,
          documentId,
          operation: AiOperation.GENERATE_STUDY_ASSETS,
          model,
          inputTokensEstimate: Math.ceil(extracted.cleanText.length / 4),
          outputTokensEstimate: null,
          status: JobStatus.COMPLETED
        }
      });

      await tx.document.update({
        where: { id: documentId },
        data: { status: "COMPLETED", errorMessage: null }
      });
    });

    await setJobState(jobId, {
      status: JobStatus.COMPLETED,
      progress: 100,
      currentStep: "COMPLETED",
      errorMessage: null
    });

    logger.info({ documentId, jobId, durationMs: Date.now() - startedAt.getTime() }, "Document processed");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Document processing failed.";
    logger.error({ err: error, documentId, jobId }, "Document processing failed");

    await prisma.$transaction([
      prisma.document.update({
        where: { id: documentId },
        data: { status: "FAILED", errorMessage: message }
      }),
      prisma.processingJob.update({
        where: { id: jobId },
        data: {
          status: JobStatus.FAILED,
          errorMessage: message,
          currentStep: "FAILED",
          completedAt: new Date()
        }
      }),
      prisma.aiUsageLog.create({
        data: {
          userId: document.userId,
          documentId,
          operation: AiOperation.GENERATE_STUDY_ASSETS,
          model: env.GEMINI_DEFAULT_MODEL,
          status: JobStatus.FAILED,
          errorCode: error instanceof AppError ? error.code : "DOCUMENT_PROCESSING_FAILED"
        }
      })
    ]);

    throw error;
  } finally {
    await prisma.processingJob.updateMany({
      where: { id: jobId, completedAt: null },
      data: { completedAt: new Date() }
    });
  }
};
