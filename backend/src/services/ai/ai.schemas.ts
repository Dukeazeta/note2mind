import { z } from "zod";

export const mindMapNodeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(["root", "topic", "subtopic", "concept"]),
  label: z.string().min(1),
  level: z.number().int().min(0),
  summary: z.string().min(1),
  keyPoints: z.array(z.string().min(1)).optional().default([]),
  references: z.array(z.string().min(1)).optional().default([])
});

export const mindMapEdgeSchema = z.object({
  source: z.string().min(1),
  target: z.string().min(1),
  label: z.string().min(1)
});

export const studyAssetsSchema = z.object({
  mindMap: z.object({
    title: z.string().min(1),
    nodes: z.array(mindMapNodeSchema).min(1),
    edges: z.array(mindMapEdgeSchema)
  }),
  summary: z.object({
    shortSummary: z.string().min(1),
    longSummary: z.string().min(1),
    keyPoints: z.array(z.string().min(1)).min(1)
  }),
  flashcards: z.array(
    z.object({
      question: z.string().min(1),
      answer: z.string().min(1),
      difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
      tags: z.array(z.string().min(1)).default([])
    })
  ),
  quiz: z.object({
    title: z.string().min(1),
    questions: z.array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string().min(1)).length(4),
        correctAnswer: z.string().min(1),
        explanation: z.string().min(1),
        difficulty: z.enum(["EASY", "MEDIUM", "HARD"])
      })
    )
  })
});

export type StudyAssets = z.infer<typeof studyAssetsSchema>;
