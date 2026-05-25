import { Router } from "express";
import { validate } from "../../common/middleware/validate";
import { requireAuth } from "../auth/auth.middleware";
import { documentsController } from "./documents.controller";
import { documentIdParamsSchema, uploadBodySchema } from "./documents.schemas";
import { upload } from "./upload.middleware";

export const documentsRouter = Router();

documentsRouter.use(requireAuth);

documentsRouter.post("/upload", upload.single("file"), validate({ body: uploadBodySchema }), documentsController.upload);
documentsRouter.get("/", documentsController.list);
documentsRouter.get("/:id", validate({ params: documentIdParamsSchema }), documentsController.get);
documentsRouter.get("/:id/status", validate({ params: documentIdParamsSchema }), documentsController.status);
documentsRouter.post("/:id/reprocess", validate({ params: documentIdParamsSchema }), documentsController.reprocess);
documentsRouter.delete("/:id", validate({ params: documentIdParamsSchema }), documentsController.delete);
documentsRouter.get("/:id/mindmap", validate({ params: documentIdParamsSchema }), documentsController.mindMap);
documentsRouter.get("/:id/summary", validate({ params: documentIdParamsSchema }), documentsController.summary);
documentsRouter.get("/:id/flashcards", validate({ params: documentIdParamsSchema }), documentsController.flashcards);
documentsRouter.get("/:id/quizzes", validate({ params: documentIdParamsSchema }), documentsController.quizzes);
