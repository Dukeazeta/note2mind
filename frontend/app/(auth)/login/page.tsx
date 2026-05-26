'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import * as authApi from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api-client';
import styles from '../auth.module.css';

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
    <div className={styles.authFormContainer}>
      <div className={styles.authFormHeader}>
        <span className="mono-eyebrow">Welcome back</span>
        <h2 className="display-lg" style={{ marginTop: '8px' }}>
          Sign in to your account
        </h2>
      </div>

      <form onSubmit={handleSubmit} className={styles.authForm}>
        {error && (
          <div className={styles.authError}>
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
            className="input"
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

      <p className={styles.authFooterText}>
        Don&apos;t have an account?{' '}
        <Link href="/register" className={styles.authLink}>
          Create one
        </Link>
      </p>
    </div>
  );
}
