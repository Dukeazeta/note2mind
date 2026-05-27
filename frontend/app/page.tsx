'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { List, X, Upload } from '@phosphor-icons/react';
import { useAuthStore } from '@/stores/auth.store';
import styles from './landing.module.css';

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const heroCta = isAuthenticated
    ? { label: 'GO TO DASHBOARD', href: '/dashboard' }
    : { label: 'GET STARTED FREE', href: '/register' };

  return (
    <>
      {/* ─── Section 1 — Landing Nav ─── */}
      <nav
        className={`${styles.landingNav} ${scrolled ? styles.landingNavScrolled : ''}`}
      >
        <div className={styles.landingNavInner}>
          <Link
            href="/"
            className={`${styles.landingNavLogo} ${scrolled ? styles.landingNavLogoScrolled : ''}`}
          >
            note2mind
          </Link>

          <ul className={styles.landingNavLinks}>
            <li>
              <a href="#features" className={styles.landingNavLink}>
                Features
              </a>
            </li>
            <li>
              <a href="#how-it-works" className={styles.landingNavLink}>
                How It Works
              </a>
            </li>
            <li>
              <a href="#testimonials" className={styles.landingNavLink}>
                Testimonials
              </a>
            </li>
          </ul>

          <div className={styles.landingNavActions}>
            {isAuthenticated ? (
              <Link href="/dashboard" className="btn btn-secondary-mint">
                DASHBOARD
              </Link>
            ) : (
              <>
                <Link href="/login" className={styles.landingNavSignIn}>
                  SIGN IN
                </Link>
                <Link href="/register" className="btn btn-secondary-mint">
                  GET STARTED
                </Link>
              </>
            )}
          </div>

          <button
            className={styles.mobileMenuToggle}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <List size={24} />}
          </button>
        </div>

        {/* Mobile menu overlay */}
        <div
          className={`${styles.mobileMenu} ${mobileMenuOpen ? styles.mobileMenuOpen : ''}`}
        >
          <a
            href="#features"
            className={styles.mobileMenuLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className={styles.mobileMenuLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            How It Works
          </a>
          <a
            href="#testimonials"
            className={styles.mobileMenuLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            Testimonials
          </a>

          <div className={styles.mobileMenuActions}>
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="btn btn-secondary-mint"
                onClick={() => setMobileMenuOpen(false)}
              >
                DASHBOARD
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={styles.mobileMenuSignIn}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  SIGN IN
                </Link>
                <Link
                  href="/register"
                  className="btn btn-secondary-mint"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  GET STARTED
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ─── Section 2 — Hero ─── */}
      <section id="hero" className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <span className={styles.heroEyebrow}>STUDY SMARTER, NOT HARDER</span>
            <h1 className={styles.heroTitle}>Turn your notes into a study system</h1>
            <p className={styles.heroSubtitle}>
              Upload any document. Get mind maps, summaries, flashcards, and quizzes
              — generated in seconds.
            </p>
            <div className={styles.heroCtas}>
              <Link href={heroCta.href} className="btn btn-secondary-mint btn-lg">
                {heroCta.label}
              </Link>
              <a href="#how-it-works" className="btn btn-ghost-on-dark btn-lg">
                SEE HOW IT WORKS
              </a>
            </div>
          </div>

          <div className={styles.heroVisual}>
            {/* TODO: Replace with <Image src='/landing-page/MindMap.png' /> when available */}
            <div className={styles.heroScreenshotPlaceholder}>
              Mind map screenshot coming soon
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 3 — Trust Bar ─── */}
      <section className={styles.trustBar}>
        <div className={styles.trustBarInner}>
          <span className={styles.trustBarLabel}>USED BY STUDENTS AT</span>
          <div className={styles.trustBarLogos}>
            <span className={styles.trustBarLogo}>IMPERIAL COLLEGE</span>
            <span className={styles.trustBarLogo}>UCL</span>
            <span className={styles.trustBarLogo}>UNIVERSITY OF LAGOS</span>
            <span className={styles.trustBarLogo}>MIT</span>
            <span className={styles.trustBarLogo}>ETH ZÜRICH</span>
            <span className={styles.trustBarLogo}>UNIVERSITY OF TORONTO</span>
          </div>
        </div>
      </section>

      {/* ─── Section 4 — How It Works ─── */}
      <section id="how-it-works" className={styles.howItWorks}>
        <div className={styles.howItWorksInner}>
          <div className={styles.sectionHeader}>
            <span className="mono-eyebrow">HOW IT WORKS</span>
            <h2 className={styles.sectionTitle}>Three steps to better grades</h2>
          </div>

          <div className={styles.stepsGrid}>
            {/* Step 1 */}
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>01</span>
              <h3 className={styles.stepTitle}>Upload your notes</h3>
              <p className={styles.stepDesc}>
                Drop a PDF, DOCX, or TXT file. We handle the rest.
              </p>
              <div className={styles.stepVisual}>
                <div className="drop-zone">
                  <Upload size={32} className="drop-zone-icon" />
                  <span className="drop-zone-title">Drop your file here</span>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>02</span>
              <h3 className={styles.stepTitle}>AI does the work</h3>
              <p className={styles.stepDesc}>
                Gemini reads, structures, and generates study materials in under a
                minute.
              </p>
              <div className={styles.stepVisual}>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{ transform: 'scaleX(0.72)' }}
                  />
                </div>
                <div className={styles.stepProgressLabels}>
                  <span className="mono-eyebrow">EXTRACTING</span>
                  <span className={`mono-eyebrow ${styles.stepLabelActive}`}>
                    ANALYZING
                  </span>
                  <span className="mono-eyebrow">GENERATING</span>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>03</span>
              <h3 className={styles.stepTitle}>Study everything</h3>
              <p className={styles.stepDesc}>
                Mind maps, summaries, flashcards, quizzes — all from one upload.
              </p>
              <div className={styles.stepVisual}>
                <Image
                  src="/landing-page/Dashboard.png"
                  alt="Note2Mind dashboard showing processed documents"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 5 — Features ─── */}
      <section id="features" className={styles.features}>
        <div className={styles.featuresInner}>
          <div className={styles.sectionHeader}>
            <span className={`mono-eyebrow ${styles.sectionEyebrowMint}`}>
              WHAT YOU GET
            </span>
            <h2 className={`${styles.sectionTitle} ${styles.sectionTitleLight}`}>
              Everything you need to ace your exams
            </h2>
          </div>

          <div className={styles.featuresGrid}>
            {/* Feature 1 — Mind Maps */}
            <div className={styles.featureCard}>
              <div className={styles.featureVisual}>
                <div className={styles.heroScreenshotPlaceholder}>
                  Mind map screenshot coming soon
                </div>
              </div>
              <span className={styles.featureLabel}>MIND MAPS</span>
              <h3 className={styles.featureTitle}>Interactive knowledge maps</h3>
              <p className={styles.featureDesc}>
                Click any topic to see summaries, key points, and references from
                your material.
              </p>
            </div>

            {/* Feature 2 — Summaries */}
            <div className={styles.featureCard}>
              <div className={styles.featureVisual}>
                <Image
                  src="/landing-page/Summary.png"
                  alt="Structured summary view"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto' }}
                />
              </div>
              <span className={styles.featureLabel}>SUMMARIES</span>
              <h3 className={styles.featureTitle}>Structured summaries</h3>
              <p className={styles.featureDesc}>
                Short overview, detailed breakdown, and numbered key points.
              </p>
            </div>

            {/* Feature 3 — Flashcards */}
            <div className={styles.featureCard}>
              <div className={styles.featureVisual}>
                <Image
                  src="/landing-page/Flashcard.png"
                  alt="Flip-to-learn flashcard interface"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto' }}
                />
              </div>
              <span className={styles.featureLabel}>FLASHCARDS</span>
              <h3 className={styles.featureTitle}>Flip-to-learn cards</h3>
              <p className={styles.featureDesc}>
                Difficulty-graded cards with shuffle mode and keyboard shortcuts.
              </p>
            </div>

            {/* Feature 4 — Quizzes */}
            <div className={styles.featureCard}>
              <div className={styles.featureVisual}>
                <Image
                  src="/landing-page/Quiz.png"
                  alt="Multiple-choice quiz with score tracking"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto' }}
                />
              </div>
              <span className={styles.featureLabel}>QUIZZES</span>
              <h3 className={styles.featureTitle}>Test your knowledge</h3>
              <p className={styles.featureDesc}>
                Multiple-choice quizzes with explanations and score tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 6 — Stats ─── */}
      <section className={styles.stats}>
        <div className={styles.statsInner}>
          <div className={styles.statsGrid}>
            <div className={`${styles.statTile} ${styles.statTileMint}`}>
              <span className={styles.statNumber}>&lt; 60s</span>
              <span className={styles.statLabel}>AVERAGE PROCESSING TIME</span>
            </div>
            <div className={`${styles.statTile} ${styles.statTilePeriwinkle}`}>
              <span className={styles.statNumber}>4</span>
              <span className={styles.statLabel}>STUDY TOOLS PER UPLOAD</span>
            </div>
            <div className={`${styles.statTile} ${styles.statTileOrange}`}>
              <span className={styles.statNumber}>100%</span>
              <span className={styles.statLabel}>FREE DURING BETA</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 7 — Testimonials ─── */}
      <section id="testimonials" className={styles.testimonials}>
        <div className={styles.testimonialsInner}>
          <div className={styles.sectionHeader}>
            <span className="mono-eyebrow">WHAT STUDENTS SAY</span>
            <h2 className={styles.sectionTitle}>
              Built for how you actually study
            </h2>
          </div>

          <div className={styles.testimonialsGrid}>
            {/* Testimonial 1 */}
            <div className={styles.testimonialCard}>
              <div className={styles.testimonialHeader}>
                <div className={styles.testimonialAvatar}>AO</div>
                <div className={styles.testimonialMeta}>
                  <span className={styles.testimonialName}>Amara Okafor</span>
                  <span className={styles.testimonialRole}>
                    Neuroscience, Year 2
                  </span>
                </div>
              </div>
              <blockquote className={styles.testimonialQuote}>
                &ldquo;I used to spend hours making flashcards by hand. Now I upload
                my lecture PDF and study in minutes.&rdquo;
              </blockquote>
              <span className={styles.testimonialStat}>12 DOCS PROCESSED</span>
            </div>

            {/* Testimonial 2 */}
            <div className={styles.testimonialCard}>
              <div className={styles.testimonialHeader}>
                <div className={styles.testimonialAvatar}>RC</div>
                <div className={styles.testimonialMeta}>
                  <span className={styles.testimonialName}>
                    Ravi Chandrasekaran
                  </span>
                  <span className={styles.testimonialRole}>
                    Economics, Postgrad
                  </span>
                </div>
              </div>
              <blockquote className={styles.testimonialQuote}>
                &ldquo;The mind maps actually helped me see connections I was
                missing. My revision strategy changed completely.&rdquo;
              </blockquote>
              <span className={styles.testimonialStat}>
                47 FLASHCARDS GENERATED
              </span>
            </div>

            {/* Testimonial 3 */}
            <div className={styles.testimonialCard}>
              <div className={styles.testimonialHeader}>
                <div className={styles.testimonialAvatar}>LV</div>
                <div className={styles.testimonialMeta}>
                  <span className={styles.testimonialName}>Lena Voronova</span>
                  <span className={styles.testimonialRole}>
                    Biomedical Engineering, Year 3
                  </span>
                </div>
              </div>
              <blockquote className={styles.testimonialQuote}>
                &ldquo;I ran the quiz feature before my pharmacology final. Got the
                highest mark in the cohort.&rdquo;
              </blockquote>
              <span className={styles.testimonialStat}>3 QUIZZES COMPLETED</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 8 — Final CTA ─── */}
      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <h2 className={styles.ctaTitle}>Start studying smarter today</h2>
          <p className={styles.ctaSubtitle}>
            Free while in beta. No credit card required.
          </p>
          <Link href={heroCta.href} className="btn btn-secondary-mint btn-lg">
            {heroCta.label}
          </Link>
        </div>
      </section>

      {/* ─── Section 9 — Footer ─── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerGrid}>
            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>Product</h4>
              <a href="#features" className={styles.footerLink}>
                Mind Maps
              </a>
              <a href="#features" className={styles.footerLink}>
                Summaries
              </a>
              <a href="#features" className={styles.footerLink}>
                Flashcards
              </a>
              <a href="#features" className={styles.footerLink}>
                Quizzes
              </a>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>Resources</h4>
              <a href="#how-it-works" className={styles.footerLink}>
                How It Works
              </a>
              <a href="#" className={styles.footerLink}>
                Changelog
              </a>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>Legal</h4>
              <a href="#" className={styles.footerLink}>
                Privacy
              </a>
              <a href="#" className={styles.footerLink}>
                Terms
              </a>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>Connect</h4>
              <a href="#" className={styles.footerLink}>
                Twitter / X
              </a>
              <a href="#" className={styles.footerLink}>
                GitHub
              </a>
            </div>
          </div>

          <div className={styles.footerDivider} />
          <div className={styles.footerWordmark}>note2mind</div>
          <div className={styles.footerDivider} />
          <div className={styles.footerBottom}>
            © 2026 Note2Mind. All rights reserved.
          </div>
        </div>
      </footer>
    </>
  );
}
