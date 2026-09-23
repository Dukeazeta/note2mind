'use client';

import { useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as documentsApi from '@/lib/api/documents';
import type { DocumentStatus } from '@/types/api';

/**
 * Hard cap on how long a single document may be polled.
 *
 * The backend guarantees a terminal state, but this is the last line of
 * defence: a document that never settles would otherwise poll the API every
 * two seconds forever, and each request keeps the database compute awake.
 */
const MAX_STATUS_POLL_MS = 5 * 60 * 1000;

// ── Query Keys ──
export const documentKeys = {
  all: ['documents'] as const,
  lists: () => [...documentKeys.all, 'list'] as const,
  list: () => [...documentKeys.lists()] as const,
  details: () => [...documentKeys.all, 'detail'] as const,
  detail: (id: string) => [...documentKeys.details(), id] as const,
  status: (id: string) => [...documentKeys.all, 'status', id] as const,
  mindmap: (id: string) => [...documentKeys.all, 'mindmap', id] as const,
  summary: (id: string) => [...documentKeys.all, 'summary', id] as const,
  flashcards: (id: string) => [...documentKeys.all, 'flashcards', id] as const,
  quizzes: (id: string) => [...documentKeys.all, 'quizzes', id] as const,
};

// ── List Documents ──
export function useDocuments() {
  return useQuery({
    queryKey: documentKeys.list(),
    queryFn: () => documentsApi.listDocuments(),
    select: (data) => data.items,
  });
}

// ── Single Document ──
export function useDocument(id: string) {
  return useQuery({
    queryKey: documentKeys.detail(id),
    queryFn: () => documentsApi.getDocument(id),
    select: (data) => data.document,
    enabled: !!id,
  });
}

// ── Document Status (with capped polling) ──
export function useDocumentStatus(id: string, enabled = true) {
  const pollWindow = useRef<{ id: string; startedAt: number; wasTerminal: boolean } | null>(null);

  return useQuery({
    queryKey: documentKeys.status(id),
    queryFn: () => documentsApi.getDocumentStatus(id),
    enabled: !!id && enabled,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      const isTerminal = status === 'COMPLETED' || status === 'FAILED';
      const previous = pollWindow.current;

      // Start a fresh window for a different document, or when a finished
      // document is reprocessed and becomes active again.
      const startsNewRun =
        !previous ||
        previous.id !== id ||
        (previous.wasTerminal && !isTerminal && status !== undefined);

      const current =
        previous && !startsNewRun
          ? { ...previous, wasTerminal: isTerminal }
          : { id, startedAt: Date.now(), wasTerminal: isTerminal };

      pollWindow.current = current;

      if (isTerminal) return false;
      if (Date.now() - current.startedAt > MAX_STATUS_POLL_MS) return false;

      return 2000; // Poll every 2s while processing
    },
  });
}

// ── Study Assets ──
export function useMindMap(id: string, status?: DocumentStatus) {
  return useQuery({
    queryKey: documentKeys.mindmap(id),
    queryFn: () => documentsApi.getMindMap(id),
    enabled: !!id && status === 'COMPLETED',
  });
}

export function useSummary(id: string, status?: DocumentStatus) {
  return useQuery({
    queryKey: documentKeys.summary(id),
    queryFn: () => documentsApi.getSummary(id),
    enabled: !!id && status === 'COMPLETED',
  });
}

export function useFlashcards(id: string, status?: DocumentStatus) {
  return useQuery({
    queryKey: documentKeys.flashcards(id),
    queryFn: () => documentsApi.getFlashcards(id),
    enabled: !!id && status === 'COMPLETED',
    select: (data) => data.items,
  });
}

export function useQuizzes(id: string, status?: DocumentStatus) {
  return useQuery({
    queryKey: documentKeys.quizzes(id),
    queryFn: () => documentsApi.getQuizzes(id),
    enabled: !!id && status === 'COMPLETED',
    select: (data) => data.items,
  });
}

// ── Mutations ──
export function useUploadDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ file, title }: { file: File; title?: string }) =>
      documentsApi.uploadDocument(file, title),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => documentsApi.deleteDocument(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: documentKeys.lists() });
    },
  });
}

export function useReprocessDocument() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => documentsApi.reprocessDocument(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: documentKeys.status(id) });
      queryClient.invalidateQueries({ queryKey: documentKeys.detail(id) });
    },
  });
}
