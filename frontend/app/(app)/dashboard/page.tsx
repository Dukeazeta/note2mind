'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CloudArrowUp,
  FileText,
  FilePdf,
  File,
  Clock,
  Trash,
  ArrowsClockwise,
  CheckCircle,
  XCircle,
  Spinner,
} from '@phosphor-icons/react';
import { useAuthStore } from '@/stores/auth.store';
import { useDocuments, useUploadDocument, useDeleteDocument, useReprocessDocument } from '@/hooks/useDocuments';
import type { Document as DocType } from '@/types/api';

// ── File type icon mapper ──
function FileIcon({ mimeType, size = 20 }: { mimeType: string; size?: number }) {
  if (mimeType === 'application/pdf') return <FilePdf size={size} weight="duotone" />;
  if (mimeType.includes('wordprocessingml')) return <FileText size={size} weight="duotone" />;
  return <File size={size} weight="duotone" />;
}

function fileTypeLabel(mime: string) {
  if (mime === 'application/pdf') return 'PDF';
  if (mime.includes('wordprocessingml')) return 'DOCX';
  return 'TXT';
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// ── Status badge ──
function StatusBadge({ status }: { status: DocType['status'] }) {
  const config: Record<string, { className: string; label: string; icon: React.ReactNode }> = {
    UPLOADED: { className: 'badge-processing', label: 'Queued', icon: <Clock size={12} /> },
    EXTRACTING_TEXT: { className: 'badge-processing', label: 'Extracting', icon: <Spinner size={12} className="spin" /> },
    PROCESSING_AI: { className: 'badge-processing', label: 'Generating', icon: <Spinner size={12} className="spin" /> },
    COMPLETED: { className: 'badge-success', label: 'Completed', icon: <CheckCircle size={12} weight="fill" /> },
    FAILED: { className: 'badge-error', label: 'Failed', icon: <XCircle size={12} weight="fill" /> },
  };
  const c = config[status] || config.UPLOADED;
  return (
    <span className={`badge ${c.className}`}>
      {c.icon} {c.label}
    </span>
  );
}

// ── Document Card ──
function DocumentCard({ doc, onDelete, onReprocess }: {
  doc: DocType;
  onDelete: (id: string) => void;
  onReprocess: (id: string) => void;
}) {
  const isProcessing = ['UPLOADED', 'EXTRACTING_TEXT', 'PROCESSING_AI'].includes(doc.status);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 100, damping: 20 }}
    >
      <Link
        href={`/documents/${doc.id}`}
        className="card card-interactive doc-card"
        style={{ display: 'block', textDecoration: 'none' }}
      >
        <div className="doc-card-header">
          <div className="doc-card-icon">
            <FileIcon mimeType={doc.mimeType} size={24} />
          </div>
          <StatusBadge status={doc.status} />
        </div>

        <h3 className="display-md doc-card-title">{doc.title}</h3>

        <div className="doc-card-meta">
          <span className="badge badge-mono badge-neutral">{fileTypeLabel(doc.mimeType)}</span>
          <span className="caption body-muted">{formatSize(doc.fileSize)}</span>
          <span className="caption body-muted">{formatDate(doc.createdAt)}</span>
        </div>

        {isProcessing && (
          <div className="progress-bar" style={{ marginTop: 'var(--space-lg)' }}>
            <div
              className="progress-bar-fill"
              style={{ transform: 'scaleX(0.3)' }}
            />
          </div>
        )}

        <div className="doc-card-actions" onClick={(e) => e.preventDefault()}>
          {doc.status === 'FAILED' && (
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onReprocess(doc.id)}
              title="Reprocess"
            >
              <ArrowsClockwise size={14} />
            </button>
          )}
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onDelete(doc.id)}
            title="Delete"
            style={{ color: 'var(--error)' }}
          >
            <Trash size={14} />
          </button>
        </div>
      </Link>

      <style jsx>{`
        .doc-card {
          position: relative;
        }

        .doc-card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-lg);
        }

        .doc-card-icon {
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: var(--hairline);
          border-radius: var(--radius-sm);
          color: var(--ink);
        }

        .doc-card-title {
          font-size: 18px;
          margin-bottom: var(--space-md);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .doc-card-meta {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          flex-wrap: wrap;
        }

        .doc-card-actions {
          display: flex;
          gap: var(--space-xs);
          margin-top: var(--space-lg);
          justify-content: flex-end;
          opacity: 0;
          transition: opacity var(--duration-fast);
        }

        .doc-card:hover .doc-card-actions {
          opacity: 1;
        }

        :global(.spin) {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </motion.div>
  );
}

// ── Upload Modal ──
function UploadModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const upload = useUploadDocument();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  const ALLOWED_TYPES = [
    'text/plain',
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const MAX_SIZE = 20 * 1024 * 1024; // 20MB

  function validateFile(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) return 'Only TXT, PDF, and DOCX files are supported.';
    if (file.size > MAX_SIZE) return 'File must be under 20 MB.';
    if (file.type === 'text/plain' && file.size > 2 * 1024 * 1024) return 'Text files must be under 2 MB.';
    return null;
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      const err = validateFile(file);
      if (err) { setError(err); return; }
      setError('');
      setSelectedFile(file);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      const err = validateFile(file);
      if (err) { setError(err); return; }
      setError('');
      setSelectedFile(file);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
  }

  async function handleUpload() {
    if (!selectedFile) return;
    setError('');
    try {
      await upload.mutateAsync({ file: selectedFile, title: title.trim() || undefined });
      onClose();
      setSelectedFile(null);
      setTitle('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    }
  }

  function handleClose() {
    if (!upload.isPending) {
      onClose();
      setSelectedFile(null);
      setTitle('');
      setError('');
    }
  }

  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <motion.div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      >
        <div className="modal-header">
          <h2 className="modal-title">Upload notes</h2>
          <button className="modal-close" onClick={handleClose}>
            <XCircle size={20} />
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(248,113,113,0.1)',
            border: '1px solid rgba(248,113,113,0.2)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--space-md) var(--space-lg)',
            fontSize: '14px',
            color: '#dc2626',
            marginBottom: 'var(--space-xl)',
          }}>
            {error}
          </div>
        )}

        {!selectedFile ? (
          <div
            className={`drop-zone ${dragActive ? 'drop-zone-active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <CloudArrowUp size={48} weight="light" className="drop-zone-icon" />
            <p className="drop-zone-title">
              Drop your file here or click to browse
            </p>
            <p className="drop-zone-subtitle">
              Supports TXT, PDF, DOCX — up to 20 MB
            </p>
            <input
              id="file-input"
              type="file"
              accept=".txt,.pdf,.docx"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
              <FileIcon mimeType={selectedFile.type} size={32} />
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={{ fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {selectedFile.name}
                </p>
                <p className="caption body-muted">{formatSize(selectedFile.size)}</p>
              </div>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => { setSelectedFile(null); setTitle(''); }}
                disabled={upload.isPending}
              >
                Change
              </button>
            </div>

            <div className="input-group">
              <label htmlFor="doc-title" className="input-label">
                Title <span style={{ color: 'var(--body)', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                id="doc-title"
                type="text"
                className="input"
                placeholder="Auto-generated from filename"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={upload.isPending}
              />
            </div>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn btn-outline" onClick={handleClose} disabled={upload.isPending}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleUpload}
            disabled={!selectedFile || upload.isPending}
          >
            {upload.isPending ? 'Uploading...' : 'Upload & process'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ── Dashboard Page ──
export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data: documents, isLoading } = useDocuments();
  const deleteDoc = useDeleteDocument();
  const reprocessDoc = useReprocessDocument();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  function handleDelete(id: string) {
    setDeleteTarget(id);
  }

  function confirmDelete() {
    if (deleteTarget) {
      deleteDoc.mutate(deleteTarget);
      setDeleteTarget(null);
    }
  }

  const greeting = user?.name ? `Welcome back, ${user.name.split(' ')[0]}` : 'Welcome back';

  return (
    <>
      {/* Hero band */}
      <section className="band-dark section-padding">
        <div className="max-content">
          <div className="dashboard-hero">
            <div>
              <span className="mono-eyebrow" style={{ color: 'var(--body)', marginBottom: '12px', display: 'block' }}>
                Dashboard
              </span>
              <h1 className="display-xl" style={{ marginBottom: '12px' }}>
                {greeting}
              </h1>
              <p className="body-lg body-muted" style={{ maxWidth: '50ch' }}>
                Upload your study notes and we will generate mind maps, summaries, flashcards, and quizzes in seconds.
              </p>
            </div>
            <button className="btn btn-secondary-mint btn-lg" onClick={() => setUploadOpen(true)}>
              <CloudArrowUp size={18} weight="bold" />
              Upload notes
            </button>
          </div>
        </div>
      </section>

      {/* Document grid */}
      <section className="section-padding">
        <div className="max-content">
          <div className="dashboard-section-header">
            <span className="mono-eyebrow">Your documents</span>
            <span className="caption body-muted">
              {documents?.length || 0} document{documents?.length !== 1 ? 's' : ''}
            </span>
          </div>

          {isLoading ? (
            <div className="doc-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton skeleton-card" style={{ height: 200 }} />
              ))}
            </div>
          ) : !documents?.length ? (
            <div className="empty-state">
              <FileText size={64} weight="light" className="empty-state-icon" />
              <h2 className="empty-state-title">No documents yet</h2>
              <p className="empty-state-description">
                Upload your first set of notes to generate study materials automatically.
              </p>
              <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
                <CloudArrowUp size={16} />
                Upload your first notes
              </button>
            </div>
          ) : (
            <div className="doc-grid">
              <AnimatePresence mode="popLayout">
                {documents.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    doc={doc}
                    onDelete={handleDelete}
                    onReprocess={(id) => reprocessDoc.mutate(id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      {/* Upload modal */}
      <AnimatePresence>
        {uploadOpen && (
          <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
        )}
      </AnimatePresence>

      {/* Delete confirmation */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <motion.div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            style={{ maxWidth: 420 }}
          >
            <h2 className="modal-title">Delete document?</h2>
            <p className="body-md body-muted" style={{ margin: 'var(--space-lg) 0' }}>
              This will permanently delete the document and all generated study materials. This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <style jsx>{`
        .dashboard-hero {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: var(--space-3xl);
        }

        .dashboard-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-2xl);
        }

        .doc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: var(--space-xl);
        }

        @media (max-width: 768px) {
          .dashboard-hero {
            flex-direction: column;
            align-items: flex-start;
          }

          .doc-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}
