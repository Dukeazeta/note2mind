import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { AppError } from "../../common/errors/app-error";
import { cleanExtractedText, countWords } from "./text-cleaner";

const supportedMimeTypes = new Set([
  "text/plain",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);

export const extractionService = {
  isSupported(mimeType: string) {
    return supportedMimeTypes.has(mimeType);
  },

  async extract(input: { buffer: Buffer; mimeType: string }) {
    let rawText = "";

    if (input.mimeType === "text/plain") {
      rawText = input.buffer.toString("utf8");
    } else if (input.mimeType === "application/pdf") {
      const parser = new PDFParse({ data: input.buffer });
      const result = await parser.getText();
      rawText = result.text;
    } else if (input.mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const result = await mammoth.extractRawText({ buffer: input.buffer });
      rawText = result.value;
    } else {
      throw new AppError(400, "FILE_TYPE_NOT_SUPPORTED", "This file type is not supported.");
    }

    const cleanText = cleanExtractedText(rawText);
    if (cleanText.length < 20) {
      throw new AppError(422, "TEXT_EXTRACTION_EMPTY", "Could not extract enough text from this document.");
    }

    return {
      rawText,
      cleanText,
      wordCount: countWords(cleanText)
    };
  }
};
