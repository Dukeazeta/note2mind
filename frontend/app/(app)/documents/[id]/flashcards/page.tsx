'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Shuffle, CaretLeft } from '@phosphor-icons/react';
import { useFlashcards } from '@/hooks/useDocuments';
import type { Difficulty } from '@/types/api';

export default function FlashcardsPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: flashcards, isLoading } = useFlashcards(id, 'COMPLETED');

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | 'ALL'>('ALL');
  const [shuffled, setShuffled] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[]>([]);

  const filtered = useMemo(() => {
    if (!flashcards) return [];
    const f = filterDifficulty === 'ALL' ? flashcards : flashcards.filter((c) => c.difficulty === filterDifficulty);
    if (shuffled && shuffleOrder.length === f.length) {
      return shuffleOrder.map((i) => f[i]);
    }
    return f;
  }, [flashcards, filterDifficulty, shuffled, shuffleOrder]);

  function doShuffle() {
    if (!filtered.length) return;
    const order = Array.from({ length: filtered.length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    setShuffleOrder(order);
    setShuffled(true);
    setCurrentIndex(0);
    setIsFlipped(false);
  }

  const goNext = useCallback(() => {
    if (currentIndex < filtered.length - 1) {
      setCurrentIndex((i) => i + 1);
      setIsFlipped(false);
    }
  }, [currentIndex, filtered.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setIsFlipped(false);
    }
  }, [currentIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goPrev(); }
      if (e.key === 'Enter') { e.preventDefault(); setIsFlipped((f) => !f); }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [goNext, goPrev]);

  const current = filtered[currentIndex];
  const difficultyColors: Record<string, string> = {
    EASY: 'var(--success)',
    MEDIUM: 'var(--warning)',
    HARD: 'var(--error)',
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80dvh' }}>
        <div className="skeleton" style={{ width: 480, height: 320, borderRadius: 'var(--radius-sm)' }} />
      </div>
    );
  }

  if (!flashcards?.length) {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">No flashcards available</h2>
        <p className="empty-state-description">Flashcards have not been generated yet.</p>
        <Link href={`/documents/${id}`} className="btn btn-primary">Back to document</Link>
      </div>
    );
  }

  return (
    <div style={{ minHeight: 'calc(100dvh - 72px)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{ borderBottom: '1px solid var(--hairline)', padding: '12px 0' }}>
        <div className="max-content flex-between">
          <Link href={`/documents/${id}`} className="btn btn-outline btn-sm">
            <CaretLeft size={14} /> Back
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="mono-eyebrow">{currentIndex + 1} / {filtered.length}</span>
            <div className="progress-bar" style={{ width: 120 }}>
              <div className="progress-bar-fill" style={{ transform: `scaleX(${(currentIndex + 1) / filtered.length})` }} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className={`btn btn-sm ${shuffled ? 'btn-secondary-mint' : 'btn-outline'}`}
              onClick={doShuffle}
              title="Shuffle"
            >
              <Shuffle size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Difficulty filter */}
      <div style={{ padding: '12px 0' }}>
        <div className="max-content" style={{ display: 'flex', justifyContent: 'center' }}>
          <div className="tab-group">
            {(['ALL', 'EASY', 'MEDIUM', 'HARD'] as const).map((d) => (
              <button
                key={d}
                className={`tab ${filterDifficulty === d ? 'tab-active' : ''}`}
                onClick={() => { setFilterDifficulty(d); setCurrentIndex(0); setIsFlipped(false); }}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Card area */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
        {!current ? (
          <p className="body-muted">No flashcards match this filter.</p>
        ) : (
          <div style={{ width: '100%', maxWidth: 560, perspective: 1000 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentIndex}-${isFlipped}`}
                initial={{ opacity: 0, rotateY: isFlipped ? -90 : 0, scale: 0.95 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 100, damping: 20 }}
                className="card"
                onClick={() => setIsFlipped(!isFlipped)}
                style={{
                  cursor: 'pointer',
                  padding: 'var(--space-3xl)',
                  minHeight: 280,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                  userSelect: 'none',
                }}
              >
                <span className="mono-eyebrow" style={{ marginBottom: 16 }}>
                  {isFlipped ? 'Answer' : 'Question'}
                </span>

                <p className={isFlipped ? 'body-lg' : 'display-md'} style={{ maxWidth: '50ch', marginBottom: 20 }}>
                  {isFlipped ? current.answer : current.question}
                </p>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  <span className="badge badge-neutral" style={{ borderColor: difficultyColors[current.difficulty], color: difficultyColors[current.difficulty] }}>
                    {current.difficulty}
                  </span>
                  {!isFlipped && current.tags.map((tag) => (
                    <span key={tag} className="badge badge-neutral">{tag}</span>
                  ))}
                </div>

                {!isFlipped && (
                  <p className="caption body-muted" style={{ marginTop: 20 }}>
                    Click or press Enter to reveal answer
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ borderTop: '1px solid var(--hairline)', padding: '16px 0' }}>
        <div className="max-content" style={{ display: 'flex', justifyContent: 'center', gap: 16 }}>
          <button className="btn btn-outline" onClick={goPrev} disabled={currentIndex === 0}>
            <ArrowLeft size={16} /> Previous
          </button>
          <button className="btn btn-primary" onClick={goNext} disabled={currentIndex >= filtered.length - 1}>
            Next <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
