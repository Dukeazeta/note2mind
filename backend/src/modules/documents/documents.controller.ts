import { AppError } from "../../common/errors/app-error";
import { asyncHandler } from "../../common/middleware/async-handler";
import { documentsService } from "./documents.service";

const userId = (req: { user?: Express.AuthUser }) => {
  if (!req.user) throw new AppError(401, "AUTH_REQUIRED", "Authentication is required.");
  return req.user.id;
};

const documentId = (req: { params: { id?: unknown } }) => {
  if (typeof req.params.id !== "string") throw new AppError(400, "VALIDATION_ERROR", "Document id is required.");
  return req.params.id;
};

export const documentsController = {
  upload: asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError(400, "FILE_REQUIRED", "A document file is required.");
    const result = await documentsService.upload({
      userId: userId(req),
      title: req.body.title,
      file: req.file
    });
    res.status(201).json({
      document: {
        id: result.document.id,
        title: result.document.title,
        status: result.document.status,
        originalName: result.document.originalName,
        mimeType: result.document.mimeType
      },
      job: {
        id: result.job.id,
        status: result.job.status,
        type: result.job.type
      }
    });
  }),

  list: asyncHandler(async (req, res) => {
    res.json({ items: await documentsService.list(userId(req)) });
  }),

  get: asyncHandler(async (req, res) => {
    res.json({ document: await documentsService.getOwned(userId(req), documentId(req)) });
  }),

  status: asyncHandler(async (req, res) => {
    res.json(await documentsService.getStatus(userId(req), documentId(req)));
  }),

  reprocess: asyncHandler(async (req, res) => {
    const job = await documentsService.reprocess(userId(req), documentId(req));
    res.status(202).json({ job });
  }),

  delete: asyncHandler(async (req, res) => {
    await documentsService.delete(userId(req), documentId(req));
    res.status(204).send();
  }),

  mindMap: asyncHandler(async (req, res) => {
    res.json(await documentsService.getMindMap(userId(req), documentId(req)));
  }),

  summary: asyncHandler(async (req, res) => {
    res.json(await documentsService.getSummary(userId(req), documentId(req)));
  }),

  flashcards: asyncHandler(async (req, res) => {
    res.json({ items: await documentsService.getFlashcards(userId(req), documentId(req)) });
  }),

  quizzes: asyncHandler(async (req, res) => {
    res.json({ items: await documentsService.getQuizzes(userId(req), documentId(req)) });
  })
};
