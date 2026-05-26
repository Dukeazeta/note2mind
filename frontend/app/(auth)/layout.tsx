'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import styles from './auth.module.css';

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
      <div className={styles.authLayout}>
        <div className={styles.authBrand} />
        <div className={styles.authFormSide}>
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
    <div className={styles.authLayout}>
      <div className={styles.authBrand}>
        <div className={styles.authBrandContent}>
          <div className={styles.authGradientRibbon} />
          <div className={styles.authBrandText}>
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
      <div className={styles.authFormSide}>
        {children}
      </div>
    </div>
  );
}
