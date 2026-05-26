'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import * as authApi from '@/lib/api/auth';
import { ApiRequestError } from '@/lib/api-client';
import styles from '../auth.module.css';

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
    <div className={styles.authFormContainer}>
      <div className={styles.authFormHeader}>
        <span className="mono-eyebrow">Get started</span>
        <h2 className="display-lg" style={{ marginTop: '8px' }}>
          Create your account
        </h2>
      </div>

      <form onSubmit={handleSubmit} className={styles.authForm}>
        {error && (
          <div className={styles.authError}>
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

      <p className={styles.authFooterText}>
        Already have an account?{' '}
        <Link href="/login" className={styles.authLink}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
