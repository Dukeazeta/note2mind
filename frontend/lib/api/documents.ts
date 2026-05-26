import { apiFetch, apiUpload } from '@/lib/api-client';
import type {
  Document,
  DocumentUploadResponse,
  DocumentListResponse,
  DocumentStatusResponse,
  ProcessingJob,
  MindMap,
  Summary,
  FlashcardListResponse,
  QuizListResponse,
} from '@/types/api';

export async function uploadDocument(
  file: File,
  title?: string
): Promise<DocumentUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  if (title) {
    formData.append('title', title);
  }
  return apiUpload<DocumentUploadResponse>('/documents/upload', formData);
}

export async function listDocuments(): Promise<DocumentListResponse> {
  return apiFetch<DocumentListResponse>('/documents');
}

export async function getDocument(id: string): Promise<{ document: Document }> {
  return apiFetch<{ document: Document }>(`/documents/${id}`);
}

export async function getDocumentStatus(
  id: string
): Promise<DocumentStatusResponse> {
  return apiFetch<DocumentStatusResponse>(`/documents/${id}/status`);
}

export async function reprocessDocument(
  id: string
): Promise<{ job: ProcessingJob }> {
  return apiFetch<{ job: ProcessingJob }>(`/documents/${id}/reprocess`, {
    method: 'POST',
  });
}

export async function deleteDocument(id: string): Promise<void> {
  return apiFetch<void>(`/documents/${id}`, {
    method: 'DELETE',
  });
}

export async function getMindMap(id: string): Promise<MindMap> {
  return apiFetch<MindMap>(`/documents/${id}/mindmap`);
}

export async function getSummary(id: string): Promise<Summary> {
  return apiFetch<Summary>(`/documents/${id}/summary`);
}

export async function getFlashcards(id: string): Promise<FlashcardListResponse> {
  return apiFetch<FlashcardListResponse>(`/documents/${id}/flashcards`);
}

export async function getQuizzes(id: string): Promise<QuizListResponse> {
  return apiFetch<QuizListResponse>(`/documents/${id}/quizzes`);
}
