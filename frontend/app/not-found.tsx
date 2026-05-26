'use client';

import Link from 'next/link';
import { ArrowLeft } from '@phosphor-icons/react';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 16,
        textAlign: 'center',
        padding: '0 24px',
      }}
    >
      <p className="mono-eyebrow" style={{ color: 'var(--body)' }}>404</p>
      <h1 className="display-xl">Page not found</h1>
      <p className="body-lg body-muted" style={{ maxWidth: '40ch', marginBottom: 16 }}>
        The page you are looking for does not exist or has been moved.
      </p>
      <Link href="/dashboard" className="btn btn-primary">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
    </div>
  );
}
