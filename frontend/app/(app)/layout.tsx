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
import styles from './app.module.css';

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
    <div className={styles.appLayout}>
      {/* Navigation Bar */}
      <nav className={`${styles.appNav} ${scrolled ? styles.appNavScrolled : ''}`}>
        <div className={`${styles.appNavInner} max-content`}>
          <Link href="/dashboard" className={styles.appNavLogo}>
            <Brain size={22} weight="bold" />
            <span className={styles.appNavWordmark}>Note2Mind</span>
          </Link>

          <div className={styles.appNavLinks}>
            <Link
              href="/dashboard"
              className={`${styles.appNavLink} ${pathname === '/dashboard' ? styles.appNavLinkActive : ''}`}
            >
              <House size={16} weight={pathname === '/dashboard' ? 'fill' : 'regular'} />
              Dashboard
            </Link>
          </div>

          <div className={styles.appNavRight}>
            <div className={styles.appNavUser}>
              <div className="avatar">{userInitial}</div>
              <span className={`${styles.appNavUserName} caption`}>{user?.name || user?.email}</span>
            </div>
            <button
              onClick={handleLogout}
              className="btn btn-ghost-on-dark btn-sm"
              title="Sign out"
            >
              <SignOut size={16} />
              <span className={styles.appNavLogoutText}>Sign out</span>
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className={styles.appNavHamburger}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <List size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <div className={styles.appMobileMenu}>
          <div className={styles.appMobileMenuContent}>
            <Link href="/dashboard" className={styles.appMobileLink} onClick={() => setMobileMenuOpen(false)}>
              <House size={20} />
              Dashboard
            </Link>
            <hr className="divider divider-dark" />
            <div className={styles.appMobileUser}>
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
      <main className={styles.appMain}>
        {children}
      </main>
    </div>
  );
}
