/* ================================================================
   Note2Mind — API Types
   TypeScript interfaces mirroring the backend Prisma schema
   ================================================================ */

// ── Enums ──
export type UserRole = 'STUDENT' | 'ADMIN';

export type DocumentStatus =
  | 'UPLOADED'
  | 'EXTRACTING_TEXT'
  | 'PROCESSING_AI'
  | 'COMPLETED'
  | 'FAILED';

export type JobType = 'PROCESS_DOCUMENT';

export type JobStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

// ── User ──
export interface User {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// ── Document ──
export interface Document {
  id: string;
  userId: string;
  title: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  storageProvider: string;
  storageKey: string;
  status: DocumentStatus;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProcessingJob {
  id: string;
  documentId: string;
  type: JobType;
  status: JobStatus;
  progress: number;
  currentStep: string | null;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentStatusResponse {
  documentId: string;
  status: DocumentStatus;
  progress: number;
  currentStep: string | null;
  errorMessage: string | null;
}

// ── Mind Map ──
export interface MindMapNode {
  id: string;
  type: 'root' | 'topic' | 'subtopic' | 'concept';
  label: string;
  level: number;
  summary: string;
  keyPoints?: string[];
  references?: string[];
}

export interface MindMapEdge {
  source: string;
  target: string;
  label: string;
}

export interface MindMapData {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}

export interface MindMap {
  id: string;
  documentId: string;
  title: string;
  data: MindMapData;
  model: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}

// ── Summary ──
export interface Summary {
  id: string;
  documentId: string;
  shortSummary: string;
  longSummary: string;
  keyPoints: string[];
  model: string;
  createdAt: string;
  updatedAt: string;
}

// ── Flashcard ──
export interface Flashcard {
  id: string;
  documentId: string;
  question: string;
  answer: string;
  difficulty: Difficulty;
  tags: string[];
  model: string;
  createdAt: string;
  updatedAt: string;
}

// ── Quiz ──
export interface QuizQuestion {
  id: string;
  quizId: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: Difficulty;
  createdAt: string;
  updatedAt: string;
}

export interface Quiz {
  id: string;
  documentId: string;
  title: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  questions: QuizQuestion[];
}

// ── API Error ──
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// ── Request Types ──
export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// ── Response Wrappers ──
export interface DocumentUploadResponse {
  document: Document;
  job: ProcessingJob;
}

export interface DocumentListResponse {
  items: Document[];
}

export interface FlashcardListResponse {
  items: Flashcard[];
}

export interface QuizListResponse {
  items: Quiz[];
}
