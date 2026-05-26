'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowsClockwise,
  Brain,
  ListBullets,
  Cards,
  Exam,
  XCircle,
  Spinner,
} from '@phosphor-icons/react';
import {
  useDocument,
  useDocumentStatus,
  useSummary,
  useReprocessDocument,
} from '@/hooks/useDocuments';
import type { DocumentStatus } from '@/types/api';

// ── Processing Steps ──
const PROCESSING_STEPS = [
  { key: 'QUEUED', label: 'Queued', statuses: ['UPLOADED'] },
  { key: 'EXTRACTING', label: 'Extracting text', statuses: ['EXTRACTING_TEXT'] },
  { key: 'GENERATING', label: 'Generating study assets', statuses: ['PROCESSING_AI'] },
  { key: 'COMPLETED', label: 'Done', statuses: ['COMPLETED'] },
];

function getStepIndex(status: DocumentStatus) {
  const idx = PROCESSING_STEPS.findIndex((s) => s.statuses.includes(status));
  return idx >= 0 ? idx : 0;
}

function ProcessingView({ status, progress, errorMessage, onReprocess }: {
  status: DocumentStatus;
  progress: number;
  errorMessage: string | null;
  onReprocess: () => void;
}) {
  const activeIndex = getStepIndex(status);

  if (status === 'FAILED') {
    return (
      <div className="empty-state" style={{ padding: 'var(--space-5xl)' }}>
        <XCircle size={64} weight="light" style={{ color: 'var(--error)', marginBottom: 24 }} />
        <h2 className="empty-state-title">Processing failed</h2>
        <p className="empty-state-description">
          {errorMessage || 'Something went wrong while processing your document.'}
        </p>
        <button className="btn btn-primary" onClick={onReprocess}>
          <ArrowsClockwise size={16} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 'var(--space-5xl) var(--space-3xl)', textAlign: 'center' }}>
      <Spinner size={40} weight="bold" style={{ color: 'var(--accent-mint)', margin: '0 auto 24px', animation: 'spin 1s linear infinite' }} />
      <h2 className="display-md" style={{ marginBottom: 8 }}>Processing your notes</h2>
      <p className="body-md body-muted" style={{ marginBottom: 32 }}>This usually takes 15-30 seconds</p>

      <div className="progress-bar progress-bar-lg" style={{ maxWidth: 400, margin: '0 auto 32px' }}>
        <div className="progress-bar-fill" style={{ transform: `scaleX(${progress / 100})` }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 32 }}>
        {PROCESSING_STEPS.map((step, i) => (
          <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div className={`status-dot ${
              i < activeIndex ? 'status-dot-success' :
              i === activeIndex ? 'status-dot-processing' :
              'status-dot-pending'
            }`} />
            <span className="mono-eyebrow" style={{
              color: i <= activeIndex ? 'var(--ink)' : 'var(--body)',
              fontSize: 10,
            }}>
              {step.label}
            </span>
          </div>
        ))}
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

// ── Summary View ──
function SummaryTab({ documentId }: { documentId: string }) {
  const { data: summary, isLoading } = useSummary(documentId, 'COMPLETED');

  if (isLoading) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="skeleton skeleton-title" />
      <div className="skeleton skeleton-text" />
      <div className="skeleton skeleton-text" />
      <div className="skeleton skeleton-text-short" />
    </div>
  );

  if (!summary) return <div className="empty-state"><p className="body-muted">No summary available yet.</p></div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3xl)' }}
    >
      {/* Short summary */}
      <div className="card" style={{ borderLeft: '3px solid var(--accent-mint)' }}>
        <span className="mono-eyebrow" style={{ marginBottom: 12, display: 'block' }}>Summary</span>
        <p className="body-lg" style={{ maxWidth: '65ch' }}>{summary.shortSummary}</p>
      </div>

      {/* Key points */}
      <div>
        <span className="mono-eyebrow" style={{ marginBottom: 16, display: 'block' }}>Key points</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {summary.keyPoints.map((point, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 100, damping: 20 }}
              style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}
            >
              <span className="badge badge-neutral badge-mono" style={{ flexShrink: 0 }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <p className="body-md" style={{ maxWidth: '65ch' }}>{point}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Long summary */}
      <div>
        <span className="mono-eyebrow" style={{ marginBottom: 12, display: 'block' }}>Detailed summary</span>
        <p className="body-md body-muted max-prose" style={{ lineHeight: 1.7 }}>
          {summary.longSummary}
        </p>
      </div>
    </motion.div>
  );
}

// ── Tab definitions ──
const TABS = [
  { key: 'mindmap', label: 'Mind map', icon: Brain },
  { key: 'summary', label: 'Summary', icon: ListBullets },
  { key: 'flashcards', label: 'Flashcards', icon: Cards },
  { key: 'quiz', label: 'Quiz', icon: Exam },
] as const;

type TabKey = (typeof TABS)[number]['key'];

function fileTypeLabel(mime: string) {
  if (mime === 'application/pdf') return 'PDF';
  if (mime.includes('wordprocessingml')) return 'DOCX';
  return 'TXT';
}

// ── Main Page ──
export default function DocumentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: doc, isLoading: docLoading } = useDocument(id);
  const isProcessing = doc && !['COMPLETED', 'FAILED'].includes(doc.status);
  const { data: statusData } = useDocumentStatus(id, !!isProcessing);
  const reprocess = useReprocessDocument();
  const [activeTab, setActiveTab] = useState<TabKey>('summary');

  // Auto-refresh document when processing completes
  const effectiveStatus = statusData?.status || doc?.status;

  if (docLoading) {
    return (
      <div className="section-padding">
        <div className="max-content">
          <div className="skeleton skeleton-title" style={{ width: 300 }} />
          <div className="skeleton skeleton-text" style={{ marginTop: 16 }} />
          <div className="skeleton skeleton-card" style={{ height: 400, marginTop: 32 }} />
        </div>
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">Document not found</h2>
        <p className="empty-state-description">This document may have been deleted.</p>
        <Link href="/dashboard" className="btn btn-primary">Back to dashboard</Link>
      </div>
    );
  }

  const showProcessing = effectiveStatus && !['COMPLETED', 'FAILED'].includes(effectiveStatus);
  const showFailed = effectiveStatus === 'FAILED';
  const showContent = effectiveStatus === 'COMPLETED';

  return (
    <>
      {/* Header band */}
      <section className="band-dark" style={{ paddingTop: 'clamp(2rem, 5vw, 3rem)', paddingBottom: 'clamp(2rem, 5vw, 3rem)' }}>
        <div className="max-content">
          <Link
            href="/dashboard"
            className="caption"
            style={{ color: 'var(--body)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}
          >
            <ArrowLeft size={14} /> Back to dashboard
          </Link>
          <h1 className="display-xl" style={{ marginBottom: 12 }}>{doc.title}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge badge-on-dark badge-mono">{fileTypeLabel(doc.mimeType)}</span>
            <span className="caption" style={{ color: 'var(--body)' }}>
              {(doc.fileSize / 1024).toFixed(1)} KB
            </span>
            <span className="caption" style={{ color: 'var(--body)' }}>
              {new Date(doc.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
      </section>

      {/* Tab bar (only when completed) */}
      {showContent && (
        <div style={{ borderBottom: '1px solid var(--hairline)', background: 'var(--canvas)' }}>
          <div className="max-content" style={{ paddingTop: 16, paddingBottom: 0 }}>
            <div className="tab-group" style={{ background: 'transparent', padding: 0, gap: 0 }}>
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.key}
                    className={`tab ${activeTab === tab.key ? 'tab-active' : ''}`}
                    onClick={() => {
                      if (tab.key === 'mindmap') {
                        router.push(`/documents/${id}/mindmap`);
                      } else if (tab.key === 'flashcards') {
                        router.push(`/documents/${id}/flashcards`);
                      } else if (tab.key === 'quiz') {
                        router.push(`/documents/${id}/quiz`);
                      } else {
                        setActiveTab(tab.key);
                      }
                    }}
                  >
                    <Icon size={14} weight={activeTab === tab.key ? 'fill' : 'regular'} style={{ marginRight: 6 }} />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      <section className="section-padding">
        <div className="max-content">
          {(showProcessing) && (
            <ProcessingView
              status={statusData?.status || doc.status}
              progress={statusData?.progress || 0}
              errorMessage={null}
              onReprocess={() => reprocess.mutate(id)}
            />
          )}

          {showFailed && (
            <ProcessingView
              status="FAILED"
              progress={0}
              errorMessage={statusData?.errorMessage || doc.errorMessage}
              onReprocess={() => reprocess.mutate(id)}
            />
          )}

          {showContent && activeTab === 'summary' && (
            <SummaryTab documentId={id} />
          )}
        </div>
      </section>
    </>
  );
}
