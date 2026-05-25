import multer from "multer";
import path from "node:path";
import { env } from "../../config/env";
import { AppError } from "../../common/errors/app-error";

const allowedTypes = new Map([
  ["text/plain", [".txt"]],
  ["application/pdf", [".pdf"]],
  ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", [".docx"]]
]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_DOCUMENT_BYTES },
  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const validExtensions = allowedTypes.get(file.mimetype);

    if (!validExtensions?.includes(extension)) {
      cb(new AppError(400, "FILE_TYPE_NOT_SUPPORTED", "Only TXT, PDF, and DOCX files are supported."));
      return;
    }

    if (file.mimetype === "text/plain" && file.size > env.MAX_TXT_BYTES) {
      cb(new AppError(400, "FILE_TOO_LARGE", "Text files must be 2 MB or smaller."));
      return;
    }

    cb(null, true);
  }
});
