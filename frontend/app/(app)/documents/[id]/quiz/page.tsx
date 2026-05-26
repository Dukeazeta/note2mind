'use client';

import { useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { CaretLeft, ArrowRight, Trophy, ArrowsClockwise } from '@phosphor-icons/react';
import { useQuizzes } from '@/hooks/useDocuments';

type QuizState = 'answering' | 'revealed' | 'results';

export default function QuizPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: quizzes, isLoading } = useQuizzes(id, 'COMPLETED');

  const quiz = quizzes?.[0]; // Use first quiz
  const questions = quiz?.questions || [];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<QuizState>('answering');
  const [answers, setAnswers] = useState<Record<number, { selected: string; correct: boolean }>>({});

  const current = questions[currentIndex];
  const totalQuestions = questions.length;

  function handleSelect(option: string) {
    if (quizState !== 'answering') return;
    setSelectedOption(option);
  }

  function handleSubmit() {
    if (!selectedOption || !current) return;
    const isCorrect = selectedOption === current.correctAnswer;
    setAnswers((prev) => ({ ...prev, [currentIndex]: { selected: selectedOption, correct: isCorrect } }));
    setQuizState('revealed');
  }

  function handleNext() {
    if (currentIndex >= totalQuestions - 1) {
      setQuizState('results');
    } else {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
      setQuizState('answering');
    }
  }

  function handleRetake() {
    setCurrentIndex(0);
    setSelectedOption(null);
    setQuizState('answering');
    setAnswers({});
  }

  const score = useMemo(() => {
    const entries = Object.values(answers);
    return entries.filter((a) => a.correct).length;
  }, [answers]);

  const scorePercent = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  function getOptionStyle(option: string): React.CSSProperties {
    if (quizState !== 'revealed') {
      return {
        borderColor: selectedOption === option ? 'var(--ink)' : 'var(--hairline)',
        background: selectedOption === option ? 'var(--ink)' : 'transparent',
        color: selectedOption === option ? 'var(--on-dark)' : 'var(--ink)',
      };
    }
    // Revealed
    if (option === current?.correctAnswer) {
      return { borderColor: 'var(--success)', background: 'rgba(52,211,153,0.1)', color: '#059669' };
    }
    if (option === selectedOption && option !== current?.correctAnswer) {
      return { borderColor: 'var(--error)', background: 'rgba(248,113,113,0.1)', color: '#dc2626' };
    }
    return { borderColor: 'var(--hairline)', background: 'transparent', color: 'var(--body)' };
  }

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80dvh' }}>
        <div className="skeleton" style={{ width: 560, height: 400, borderRadius: 'var(--radius-sm)' }} />
      </div>
    );
  }

  if (!quiz || !questions.length) {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">No quiz available</h2>
        <p className="empty-state-description">Quiz questions have not been generated yet.</p>
        <Link href={`/documents/${id}`} className="btn btn-primary">Back to document</Link>
      </div>
    );
  }

  // ── Results Screen ──
  if (quizState === 'results') {
    return (
      <div style={{ minHeight: 'calc(100dvh - 72px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          style={{ textAlign: 'center', maxWidth: 480 }}
        >
          <Trophy size={56} weight="duotone" style={{ color: 'var(--accent-orange)', marginBottom: 24 }} />
          <p className="mono-eyebrow" style={{ marginBottom: 8 }}>Quiz complete</p>
          <p className="display-xxl brand-gradient-text" style={{ marginBottom: 8 }}>{scorePercent}%</p>
          <p className="body-lg body-muted" style={{ marginBottom: 8 }}>
            You got {score} out of {totalQuestions} correct
          </p>

          {/* Breakdown */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 32, marginBottom: 32 }}>
            {(['EASY', 'MEDIUM', 'HARD'] as const).map((diff) => {
              const qs = questions.filter((q) => q.difficulty === diff);
              const correct = qs.filter((q) => {
                const qIndex = questions.indexOf(q);
                return answers[qIndex]?.correct;
              }).length;
              if (!qs.length) return null;
              return (
                <div key={diff} style={{ textAlign: 'center' }}>
                  <p className="display-md">{correct}/{qs.length}</p>
                  <p className="mono-eyebrow" style={{ marginTop: 4 }}>{diff}</p>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={handleRetake}>
              <ArrowsClockwise size={16} /> Retake
            </button>
            <Link href={`/documents/${id}`} className="btn btn-primary">
              Back to document
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // ── Question Screen ──
  return (
    <div style={{ minHeight: 'calc(100dvh - 72px)', display: 'flex', flexDirection: 'column' }}>
      {/* Top bar */}
      <div style={{ borderBottom: '1px solid var(--hairline)', padding: '12px 0' }}>
        <div className="max-content flex-between">
          <Link href={`/documents/${id}`} className="btn btn-outline btn-sm">
            <CaretLeft size={14} /> Back
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="mono-eyebrow">{currentIndex + 1} / {totalQuestions}</span>
          </div>
          <span className="badge badge-neutral badge-mono">{current?.difficulty}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="progress-bar" style={{ borderRadius: 0 }}>
        <div className="progress-bar-fill" style={{ transform: `scaleX(${(currentIndex + 1) / totalQuestions})`, borderRadius: 0 }} />
      </div>

      {/* Question */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-2xl)' }}>
        <div style={{ width: '100%', maxWidth: 600 }}>
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
          >
            <p className="display-md" style={{ marginBottom: 32, textAlign: 'center' }}>
              {current?.question}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {current?.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleSelect(option)}
                  disabled={quizState === 'revealed'}
                  style={{
                    display: 'block',
                    width: '100%',
                    textAlign: 'left',
                    padding: '14px 20px',
                    border: '1px solid',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '16px',
                    cursor: quizState === 'revealed' ? 'default' : 'pointer',
                    transition: 'all 200ms cubic-bezier(0.32, 0.72, 0, 1)',
                    fontFamily: 'var(--font-display)',
                    ...getOptionStyle(option),
                  }}
                >
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, marginRight: 12, opacity: 0.5 }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              ))}
            </div>

            {/* Explanation */}
            {quizState === 'revealed' && current && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.3 }}
                className="card"
                style={{ marginTop: 24, borderLeft: '3px solid var(--accent-mint)' }}
              >
                <span className="mono-eyebrow" style={{ marginBottom: 8, display: 'block' }}>Explanation</span>
                <p className="body-md">{current.explanation}</p>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Bottom actions */}
      <div style={{ borderTop: '1px solid var(--hairline)', padding: '16px 0' }}>
        <div className="max-content" style={{ display: 'flex', justifyContent: 'center' }}>
          {quizState === 'answering' ? (
            <button className="btn btn-primary" onClick={handleSubmit} disabled={!selectedOption}>
              Check answer
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleNext}>
              {currentIndex >= totalQuestions - 1 ? 'See results' : 'Next question'} <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
