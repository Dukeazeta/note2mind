'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import {
  House,
  SignOut,
  List,
  X,
  Brain,
} from '@phosphor-icons/react';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 20);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  async function handleLogout() {
    await logout();
    router.replace('/login');
  }

  if (isLoading || !isAuthenticated) {
    return (
      <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="skeleton" style={{ width: 120, height: 32, borderRadius: 'var(--radius-sm)' }} />
      </div>
    );
  }

  const userInitial = user?.name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || '?';

  return (
    <div className="app-layout">
      {/* Navigation Bar */}
      <nav className={`app-nav ${scrolled ? 'app-nav-scrolled' : ''}`}>
        <div className="app-nav-inner max-content">
          <Link href="/dashboard" className="app-nav-logo">
            <Brain size={22} weight="bold" />
            <span className="app-nav-wordmark">Note2Mind</span>
          </Link>

          <div className="app-nav-links">
            <Link
              href="/dashboard"
              className={`app-nav-link ${pathname === '/dashboard' ? 'app-nav-link-active' : ''}`}
            >
              <House size={16} weight={pathname === '/dashboard' ? 'fill' : 'regular'} />
              Dashboard
            </Link>
          </div>

          <div className="app-nav-right">
            <div className="app-nav-user">
              <div className="avatar">{userInitial}</div>
              <span className="app-nav-user-name caption">{user?.name || user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-ghost-on-dark btn-sm"
              title="Sign out"
            >
              <SignOut size={16} />
              <span className="app-nav-logout-text">Sign out</span>
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="app-nav-hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <List size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className="app-mobile-menu">
          <div className="app-mobile-menu-content">
            <Link href="/dashboard" className="app-mobile-link" onClick={() => setMobileMenuOpen(false)}>
              <House size={20} />
              Dashboard
            </Link>
            <hr className="divider divider-dark" />
            <div className="app-mobile-user">
              <div className="avatar">{userInitial}</div>
              <span style={{ color: 'var(--on-dark)' }}>{user?.name || user?.email}</span>
            </div>
            <button onClick={handleLogout} className="btn btn-outline" style={{ width: '100%', color: 'var(--on-dark)', borderColor: 'var(--surface-dark-soft)' }}>
              <SignOut size={16} />
              Sign out
            </button>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="app-main">
        {children}
      </main>

      <style jsx>{`
        .app-layout {
          min-height: 100dvh;
        }

        .app-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 30;
          padding: var(--space-md) 0;
          transition: background-color var(--duration-fast) var(--ease-out-expo);
        }

        .app-nav-scrolled {
          background-color: rgba(1, 1, 32, 0.95);
          backdrop-filter: blur(12px);
        }

        .app-nav-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 48px;
          background-color: var(--canvas-dark);
          border-radius: var(--radius-md);
          padding: 0 var(--space-xl);
          border: 1px solid var(--surface-dark-soft);
        }

        .app-nav-scrolled .app-nav-inner {
          background-color: rgba(1, 1, 32, 0.8);
        }

        .app-nav-logo {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
          color: var(--on-dark);
          text-decoration: none;
          flex-shrink: 0;
        }

        .app-nav-wordmark {
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 500;
          letter-spacing: -0.02em;
        }

        .app-nav-links {
          display: flex;
          align-items: center;
          gap: var(--space-lg);
        }

        .app-nav-link {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 14px;
          color: var(--body);
          text-decoration: none;
          transition: color var(--duration-fast);
          padding: 6px 12px;
          border-radius: var(--radius-sm);
        }

        .app-nav-link:hover,
        .app-nav-link-active {
          color: var(--on-dark);
        }

        .app-nav-right {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        .app-nav-user {
          display: flex;
          align-items: center;
          gap: var(--space-sm);
        }

        .app-nav-user-name {
          color: var(--body);
          max-width: 140px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .app-nav-hamburger {
          display: none;
          color: var(--on-dark);
          width: 36px;
          height: 36px;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
        }

        .app-main {
          padding-top: 72px;
        }

        .app-mobile-menu {
          position: fixed;
          inset: 0;
          z-index: 25;
          background-color: rgba(1, 1, 32, 0.97);
          backdrop-filter: blur(20px);
          padding: 96px var(--space-lg) var(--space-lg);
        }

        .app-mobile-menu-content {
          display: flex;
          flex-direction: column;
          gap: var(--space-xl);
        }

        .app-mobile-link {
          display: flex;
          align-items: center;
          gap: var(--space-md);
          font-size: 18px;
          font-weight: 500;
          color: var(--on-dark);
          text-decoration: none;
          padding: var(--space-md) 0;
        }

        .app-mobile-user {
          display: flex;
          align-items: center;
          gap: var(--space-md);
        }

        @media (max-width: 768px) {
          .app-nav-links,
          .app-nav-right {
            display: none;
          }

          .app-nav-hamburger {
            display: flex;
          }

          .app-nav-logout-text {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
