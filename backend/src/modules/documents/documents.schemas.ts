import { z } from "zod";

export const documentIdParamsSchema = z.object({
  id: z.string().uuid()
});

export const uploadBodySchema = z.object({
  title: z.string().trim().min(1).max(180).optional()
});
