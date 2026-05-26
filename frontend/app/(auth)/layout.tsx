'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading) {
    return (
      <div className="auth-layout">
        <div className="auth-brand" />
        <div className="auth-form-side">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', maxWidth: '400px' }}>
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-text" />
            <div className="skeleton" style={{ height: '44px' }} />
            <div className="skeleton" style={{ height: '44px' }} />
          </div>
        </div>
      </div>
    );
  }

  if (isAuthenticated) return null;

  return (
    <div className="auth-layout">
      <div className="auth-brand">
        <div className="auth-brand-content">
          <div className="auth-gradient-ribbon" />
          <div className="auth-brand-text">
            <span className="mono-eyebrow" style={{ color: 'var(--body)', marginBottom: '16px', display: 'block' }}>
              Study smarter
            </span>
            <h1 className="display-xxl" style={{ color: 'var(--on-dark)', marginBottom: '16px' }}>
              Note2Mind
            </h1>
            <p className="body-lg" style={{ color: 'var(--body)', maxWidth: '40ch' }}>
              Upload your notes. Get mind maps, summaries, flashcards, and quizzes — generated in seconds.
            </p>
          </div>
        </div>
      </div>
      <div className="auth-form-side">
        {children}
      </div>

      <style jsx>{`
        .auth-layout {
          display: grid;
          grid-template-columns: 1fr 1fr;
          min-height: 100dvh;
        }

        .auth-brand {
          background-color: var(--canvas-dark);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-3xl);
          position: relative;
          overflow: hidden;
        }

        .auth-brand-content {
          position: relative;
          z-index: 1;
          max-width: 480px;
        }

        .auth-gradient-ribbon {
          width: 200px;
          height: 200px;
          border-radius: 50%;
          background: linear-gradient(
            135deg,
            var(--accent-orange),
            var(--accent-magenta),
            var(--accent-periwinkle)
          );
          filter: blur(80px);
          opacity: 0.4;
          position: absolute;
          top: -40px;
          right: -60px;
        }

        .auth-brand-text {
          position: relative;
        }

        .auth-form-side {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: var(--space-3xl);
          background-color: var(--canvas);
        }

        @media (max-width: 768px) {
          .auth-layout {
            grid-template-columns: 1fr;
          }

          .auth-brand {
            padding: var(--space-3xl) var(--space-lg);
            min-height: auto;
          }

          .auth-brand-content {
            max-width: 100%;
          }

          .auth-form-side {
            padding: var(--space-2xl) var(--space-lg);
          }
        }
      `}</style>
    </div>
  );
}
