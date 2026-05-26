'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import * as authApi from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api-client';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await authApi.login({
        email: email.toLowerCase().trim(),
        password,
      });
      login(response);
      router.replace('/dashboard');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.code === 'AUTH_INVALID_CREDENTIALS') {
          setError('Invalid email or password.');
        } else if (err.code === 'VALIDATION_ERROR') {
          setError('Please check your input and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="auth-form-container">
      <div className="auth-form-header">
        <span className="mono-eyebrow">Welcome back</span>
        <h2 className="display-lg" style={{ marginTop: '8px' }}>
          Sign in to your account
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <div className="input-group">
          <label htmlFor="login-email" className="input-label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className={`input ${error ? '' : ''}`}
            placeholder="you@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            autoFocus
            disabled={isSubmitting}
          />
        </div>

        <div className="input-group">
          <label htmlFor="login-password" className="input-label">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="input"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            disabled={isSubmitting}
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isSubmitting}
          style={{ width: '100%', marginTop: '8px' }}
        >
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="auth-footer-text">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="auth-link">
          Create one
        </Link>
      </p>

      <style jsx>{`
        .auth-form-container {
          width: 100%;
          max-width: 400px;
        }

        .auth-form-header {
          margin-bottom: var(--space-3xl);
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: var(--space-xl);
        }

        .auth-error {
          background-color: rgba(248, 113, 113, 0.1);
          border: 1px solid rgba(248, 113, 113, 0.2);
          border-radius: var(--radius-sm);
          padding: var(--space-md) var(--space-lg);
          font-size: 14px;
          color: #dc2626;
          line-height: 1.4;
        }

        .auth-footer-text {
          margin-top: var(--space-2xl);
          font-size: 14px;
          color: var(--body);
          text-align: center;
        }

        .auth-link {
          color: var(--ink);
          font-weight: 500;
          text-decoration: underline;
          text-underline-offset: 2px;
        }

        .auth-link:hover {
          color: var(--accent-magenta);
        }
      `}</style>
    </div>
  );
}
