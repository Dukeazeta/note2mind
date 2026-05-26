'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import * as authApi from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api-client';

export default function RegisterPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await authApi.register({
        email: email.toLowerCase().trim(),
        password,
        ...(name.trim() ? { name: name.trim() } : {}),
      });
      login(response);
      router.replace('/dashboard');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.code === 'AUTH_EMAIL_TAKEN') {
          setError('An account with this email already exists.');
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
        <span className="mono-eyebrow">Get started</span>
        <h2 className="display-lg" style={{ marginTop: '8px' }}>
          Create your account
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        {error && (
          <div className="auth-error">
            {error}
          </div>
        )}

        <div className="input-group">
          <label htmlFor="register-name" className="input-label">
            Name <span style={{ color: 'var(--body)', fontWeight: 400 }}>(optional)</span>
          </label>
          <input
            id="register-name"
            type="text"
            className="input"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            autoFocus
            disabled={isSubmitting}
            maxLength={120}
          />
        </div>

        <div className="input-group">
          <label htmlFor="register-email" className="input-label">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            className="input"
            placeholder="you@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={isSubmitting}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="register-password" className="input-label">
            Password
          </label>
          <input
            id="register-password"
            type="password"
            className="input"
            placeholder="Min. 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            disabled={isSubmitting}
            minLength={8}
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="register-confirm" className="input-label">
            Confirm password
          </label>
          <input
            id="register-confirm"
            type="password"
            className="input"
            placeholder="Repeat your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            disabled={isSubmitting}
            required
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isSubmitting}
          style={{ width: '100%', marginTop: '8px' }}
        >
          {isSubmitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="auth-footer-text">
        Already have an account?{' '}
        <Link href="/login" className="auth-link">
          Sign in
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
