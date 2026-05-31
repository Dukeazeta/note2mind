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
              <a
                href="#features"
                className={`${styles.landingNavLink} ${scrolled ? styles.landingNavLinkScrolled : ''}`}
              >
                Product
              </a>
            </li>
            <li>
              <a
                href="#how-it-works"
                className={`${styles.landingNavLink} ${scrolled ? styles.landingNavLinkScrolled : ''}`}
              >
                How it works
              </a>
            </li>
            <li>
              <a
                href="#study-tools"
                className={`${styles.landingNavLink} ${scrolled ? styles.landingNavLinkScrolled : ''}`}
              >
                Study tools
              </a>
            </li>
            <li>
              <a
                href="#stats"
                className={`${styles.landingNavLink} ${scrolled ? styles.landingNavLinkScrolled : ''}`}
              >
                Results
              </a>
            </li>
          </ul>

          <div className={styles.landingNavActions}>
            {isAuthenticated ? (
              <Link href="/dashboard" className="btn btn-primary">
                DASHBOARD
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className={`${styles.landingNavSignIn} ${scrolled ? styles.landingNavSignInScrolled : ''}`}
                >
                  SIGN IN
                </Link>
                <Link href="/register" className="btn btn-primary">
                  GET STARTED
                </Link>
              </>
            )}
          </div>

          <button
            className={`${styles.mobileMenuToggle} ${scrolled ? styles.mobileMenuToggleScrolled : ''}`}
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
            Product
          </a>
          <a
            href="#how-it-works"
            className={styles.mobileMenuLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            How it works
          </a>
          <a
            href="#study-tools"
            className={styles.mobileMenuLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            Study tools
          </a>
          <a
            href="#stats"
            className={styles.mobileMenuLink}
            onClick={() => setMobileMenuOpen(false)}
          >
            Results
          </a>

          <div className={styles.mobileMenuActions}>
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="btn btn-primary"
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
                  className="btn btn-primary"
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
            <span className={styles.heroEyebrow}>AI STUDY WORKSPACE</span>
            <h1 className={styles.heroTitle}>
              Turn dense notes into a study system
            </h1>
            <p className={styles.heroSubtitle}>
              Upload PDFs, DOCX, or text notes and get structured summaries,
              interactive mind maps, flashcards, and quizzes — generated in
              under a minute.
            </p>
            <div className={styles.heroCtas}>
              <Link href={heroCta.href} className="btn btn-secondary-mint btn-lg">
                {heroCta.label}
              </Link>
              <a href="#how-it-works" className="btn btn-ghost-on-dark btn-lg">
                SEE HOW IT WORKS
              </a>
            </div>
            <div className={styles.heroProofRow}>
              <span className={styles.heroProofItem}>PDF · DOCX · TXT SUPPORTED</span>
              <span className={styles.heroProofItem}>FREE DURING BETA</span>
              <span className={styles.heroProofItem}>NO CREDIT CARD</span>
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.heroMockup}>
              <div className={styles.heroMockupHeader}>
                <span className={styles.heroMockupDot} />
                <span className={styles.heroMockupDot} />
                <span className={styles.heroMockupDot} />
                <span className={styles.heroMockupTitle}>NOTE2MIND</span>
              </div>
              <div className={styles.heroMockupBody}>
                <div className={styles.heroGradientRibbon} />
                <div className={styles.mindMapContainer}>
                  {/* SVG connection lines */}
                  <svg className={styles.mindMapLines} viewBox="0 0 500 280" fill="none" preserveAspectRatio="xMidYMid meet">
                    {/* Center to children */}
                    <line x1="180" y1="140" x2="60" y2="50" stroke="rgba(200,246,249,0.2)" strokeWidth="1" />
                    <line x1="180" y1="140" x2="70" y2="230" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <line x1="180" y1="140" x2="310" y2="45" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <line x1="180" y1="140" x2="300" y2="230" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    {/* Sub-branches */}
                    <line x1="60" y1="50" x2="15" y2="16" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                    <line x1="310" y1="45" x2="310" y2="95" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                  </svg>

                  {/* Center node */}
                  <div
                    className={`${styles.mindMapNode} ${styles.mindMapNodeCenter}`}
                    style={{ left: '110px', top: '120px' }}
                  >
                    Cellular Respiration
                  </div>

                  {/* Child nodes */}
                  <div
                    className={`${styles.mindMapNode} ${styles.mindMapNodeActive}`}
                    style={{ left: '2px', top: '28px' }}
                  >
                    Glycolysis
                  </div>
                  <div
                    className={styles.mindMapNode}
                    style={{ left: '10px', top: '210px' }}
                  >
                    Krebs Cycle
                  </div>
                  <div
                    className={styles.mindMapNode}
                    style={{ left: '260px', top: '24px' }}
                  >
                    Electron Transport
                  </div>
                  <div
                    className={styles.mindMapNode}
                    style={{ left: '248px', top: '210px' }}
                  >
                    ATP Synthesis
                  </div>
                </div>

                {/* Side panel with study material previews */}
                <div className={styles.heroSidePanel}>
                  <div className={styles.heroSidePanelCard}>
                    <span className={styles.heroSidePanelLabel}>SUMMARY</span>
                    <div className={styles.heroSidePanelThumb}>
                      <Image
                        src="/landing-page/Summary.png"
                        alt="Summary preview"
                        width={140}
                        height={79}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  </div>
                  <div className={styles.heroSidePanelCard}>
                    <span className={styles.heroSidePanelLabel}>FLASHCARDS</span>
                    <div className={styles.heroSidePanelThumb}>
                      <Image
                        src="/landing-page/Flashcard.png"
                        alt="Flashcards preview"
                        width={140}
                        height={79}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  </div>
                  <div className={styles.heroSidePanelCard}>
                    <span className={styles.heroSidePanelLabel}>QUIZ</span>
                    <div className={styles.heroSidePanelThumb}>
                      <Image
                        src="/landing-page/Quiz.png"
                        alt="Quiz preview"
                        width={140}
                        height={79}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 3 — Trust / Use Case Strip ─── */}
      <section className={styles.trustBar}>
        <div className={styles.trustBarInner}>
          <div className={styles.trustBarItems}>
            <span className={styles.trustBarItem}>BUILT FOR LECTURE NOTES</span>
            <span className={styles.trustBarItem}>EXAM REVISION</span>
            <span className={styles.trustBarItem}>RESEARCH PAPERS</span>
            <span className={styles.trustBarItem}>WEEKLY READING</span>
            <span className={styles.trustBarItem}>VISUAL LEARNERS</span>
          </div>
        </div>
      </section>

      {/* ─── Section 4 — How It Works ─── */}
      <section id="how-it-works" className={styles.howItWorks}>
        <div className={styles.howItWorksInner}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionEyebrow}>HOW IT WORKS</span>
            <h2 className={styles.sectionTitle}>Three steps to a complete study set</h2>
          </div>

          <div className={styles.stepsGrid}>
            {/* Step 1 */}
            <div className={styles.stepCard}>
              <span className={styles.stepNumber}>01</span>
              <h3 className={styles.stepTitle}>Upload your material</h3>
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
              <h3 className={styles.stepTitle}>AI structures the content</h3>
              <p className={styles.stepDesc}>
                Gemini reads, structures, and generates study materials in under a minute.
              </p>
              <div className={styles.stepVisual}>
                <div className="progress-bar" style={{ margin: '16px' }}>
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
              <h3 className={styles.stepTitle}>Study from every angle</h3>
              <p className={styles.stepDesc}>
                Mind maps, summaries, flashcards, quizzes — all from one upload.
              </p>
              <div className={styles.stepVisual}>
                <Image
                  src="/landing-page/Dashboard.png"
                  alt="Note2Mind dashboard showing processed documents"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 5 — Product / Study Tools ─── */}
      <section id="study-tools" className={styles.features}>
        <div className={styles.featuresInner}>
          <div className={styles.sectionHeader}>
            <span className={`${styles.sectionEyebrow} ${styles.sectionEyebrowMint}`}>
              STUDY TOOLS
            </span>
            <h2 className={`${styles.sectionTitle} ${styles.sectionTitleLight}`}>
              Four ways to learn from every upload
            </h2>
          </div>

          <div className={styles.featuresGrid}>
            {/* Feature 1 — Mind Maps (Large) */}
            <div className={styles.featureCard}>
              <span className={styles.featureLabel}>MIND MAPS</span>
              <h3 className={styles.featureTitle}>Interactive topic graph</h3>
              <p className={styles.featureDesc}>
                Click any node to expand subtopics, view summaries, and see how
                concepts connect across your material.
              </p>
              <div className={styles.featureVisual}>
                <div className={styles.featureMindMapMini}>
                  <svg width="100%" height="100%" viewBox="0 0 380 200" fill="none" preserveAspectRatio="xMidYMid meet">
                    {/* Lines */}
                    <line x1="190" y1="100" x2="60" y2="35" stroke="rgba(200,246,249,0.25)" strokeWidth="1" />
                    <line x1="190" y1="100" x2="60" y2="165" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                    <line x1="190" y1="100" x2="320" y2="35" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                    <line x1="190" y1="100" x2="320" y2="165" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                    {/* Center node */}
                    <rect x="135" y="82" width="110" height="36" rx="4" fill="rgba(200,246,249,0.1)" stroke="rgba(200,246,249,0.3)" strokeWidth="1" />
                    <text x="190" y="105" textAnchor="middle" fill="white" fontSize="11" fontWeight="500" fontFamily="var(--font-display)">Cell Biology</text>
                    {/* Child nodes */}
                    <rect x="15" y="18" width="90" height="32" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(200,246,249,0.2)" strokeWidth="1" />
                    <text x="60" y="39" textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize="10" fontFamily="var(--font-display)">Mitosis</text>
                    <rect x="15" y="148" width="90" height="32" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <text x="60" y="169" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="10" fontFamily="var(--font-display)">Membrane</text>
                    <rect x="275" y="18" width="90" height="32" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <text x="320" y="39" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="10" fontFamily="var(--font-display)">Organelles</text>
                    <rect x="275" y="148" width="90" height="32" rx="4" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                    <text x="320" y="169" textAnchor="middle" fill="rgba(255,255,255,0.6)" fontSize="10" fontFamily="var(--font-display)">DNA Repair</text>
                  </svg>
                </div>
              </div>
            </div>

            {/* Feature 2 — Summaries */}
            <div className={styles.featureCard}>
              <span className={styles.featureLabel}>SUMMARIES</span>
              <h3 className={styles.featureTitle}>Structured summaries</h3>
              <p className={styles.featureDesc}>
                Short overview, detailed breakdown, and numbered key points.
              </p>
              <div className={styles.featureVisual}>
                <Image
                  src="/landing-page/Summary.png"
                  alt="Structured summary view"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>

            {/* Feature 3 — Flashcards */}
            <div className={styles.featureCard}>
              <span className={styles.featureLabel}>FLASHCARDS</span>
              <h3 className={styles.featureTitle}>Flip-to-learn cards</h3>
              <p className={styles.featureDesc}>
                Difficulty-graded cards with shuffle mode and keyboard shortcuts.
              </p>
              <div className={styles.featureVisual}>
                <Image
                  src="/landing-page/Flashcard.png"
                  alt="Flip-to-learn flashcard interface"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>

            {/* Feature 4 — Quizzes */}
            <div className={styles.featureCard}>
              <span className={styles.featureLabel}>QUIZZES</span>
              <h3 className={styles.featureTitle}>Test your knowledge</h3>
              <p className={styles.featureDesc}>
                Multiple-choice quizzes with explanations and score tracking.
              </p>
              <div className={styles.featureVisual}>
                <Image
                  src="/landing-page/Quiz.png"
                  alt="Multiple-choice quiz with score tracking"
                  width={600}
                  height={400}
                  style={{ width: '100%', height: 'auto', display: 'block' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 6 — Stats ─── */}
      <section id="stats" className={styles.stats}>
        <div className={styles.statsInner}>
          <div className={styles.statsGrid}>
            <div className={`${styles.statTile} ${styles.statTileMint}`}>
              <span className={styles.statNumber}>&lt; 60s</span>
              <span className={styles.statLabel}>AVERAGE GENERATION TIME</span>
            </div>
            <div className={`${styles.statTile} ${styles.statTilePeriwinkle}`}>
              <span className={styles.statNumber}>4</span>
              <span className={styles.statLabel}>STUDY MODES PER UPLOAD</span>
            </div>
            <div className={`${styles.statTile} ${styles.statTileOrange}`}>
              <span className={styles.statNumber}>Free</span>
              <span className={styles.statLabel}>DURING BETA</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 7 — Student Workflow ─── */}
      <section className={styles.workflow}>
        <div className={styles.workflowInner}>
          <div className={styles.workflowContent}>
            <span className={`${styles.sectionEyebrow} ${styles.sectionEyebrowMint}`}>
              YOUR WORKFLOW
            </span>
            <h2 className={styles.workflowTitle}>
              From lecture dump to revision plan
            </h2>
            <p className={styles.workflowSubtitle}>
              One upload produces an entire study system. No switching between apps,
              no manual formatting.
            </p>
          </div>

          <div className={styles.workflowTimeline}>
            <div className={styles.workflowStep}>
              <span className={styles.workflowStepNumber}>01</span>
              <span className={styles.workflowStepLabel}>Upload lecture PDF</span>
              <span className={styles.workflowStepDesc}>Any format</span>
            </div>
            <div className={styles.workflowStep}>
              <span className={styles.workflowStepNumber}>02</span>
              <span className={styles.workflowStepLabel}>Generate summary</span>
              <span className={styles.workflowStepDesc}>Key points extracted</span>
            </div>
            <div className={styles.workflowStep}>
              <span className={styles.workflowStepNumber}>03</span>
              <span className={styles.workflowStepLabel}>Explore mind map</span>
              <span className={styles.workflowStepDesc}>Visual connections</span>
            </div>
            <div className={styles.workflowStep}>
              <span className={styles.workflowStepNumber}>04</span>
              <span className={styles.workflowStepLabel}>Practice flashcards</span>
              <span className={styles.workflowStepDesc}>Active recall</span>
            </div>
            <div className={styles.workflowStep}>
              <span className={styles.workflowStepNumber}>05</span>
              <span className={styles.workflowStepLabel}>Take quiz</span>
              <span className={styles.workflowStepDesc}>Test readiness</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 8 — Testimonials / Social Proof ─── */}
      <section id="testimonials" className={styles.testimonials}>
        <div className={styles.testimonialsInner}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionEyebrow}>BETA FEEDBACK</span>
            <h2 className={styles.sectionTitle}>
              What students are saying
            </h2>
          </div>

          <div className={styles.testimonialsGrid}>
            <div className={styles.testimonialCard}>
              <blockquote className={styles.testimonialQuote}>
                &ldquo;The mind map helped me see connections I was completely
                missing in my lecture notes.&rdquo;
              </blockquote>
              <span className={styles.testimonialSource}>BETA STUDENT</span>
            </div>

            <div className={styles.testimonialCard}>
              <blockquote className={styles.testimonialQuote}>
                &ldquo;Flashcards saved me from rewriting the same notes
                three times before every exam.&rdquo;
              </blockquote>
              <span className={styles.testimonialSource}>BETA STUDENT</span>
            </div>

            <div className={styles.testimonialCard}>
              <blockquote className={styles.testimonialQuote}>
                &ldquo;The quiz explanations made revision less passive.
                I actually understood what I got wrong.&rdquo;
              </blockquote>
              <span className={styles.testimonialSource}>BETA STUDENT</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Section 9 — Final CTA ─── */}
      <section className={styles.cta}>
        <div className={styles.ctaInner}>
          <h2 className={styles.ctaTitle}>
            Build your next revision session from one upload
          </h2>
          <p className={styles.ctaSubtitle}>
            Free while in beta. Upload notes and generate a complete study set
            in minutes.
          </p>
          <div className={styles.ctaActions}>
            <Link href={heroCta.href} className="btn btn-secondary-mint btn-lg">
              {heroCta.label}
            </Link>
            <Link href="/login" className={styles.ctaSignIn}>
              SIGN IN
            </Link>
          </div>
        </div>
      </section>

      {/* ─── Section 10 — Footer ─── */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerGrid}>
            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>Product</h4>
              <a href="#study-tools" className={styles.footerLink}>
                Mind Maps
              </a>
              <a href="#study-tools" className={styles.footerLink}>
                Summaries
              </a>
              <a href="#study-tools" className={styles.footerLink}>
                Flashcards
              </a>
              <a href="#study-tools" className={styles.footerLink}>
                Quizzes
              </a>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>App</h4>
              <Link href="/dashboard" className={styles.footerLink}>
                Dashboard
              </Link>
              <Link href="/register" className={styles.footerLink}>
                Upload notes
              </Link>
              <Link href="/dashboard" className={styles.footerLink}>
                Study library
              </Link>
            </div>

            <div className={styles.footerColumn}>
              <h4 className={styles.footerColumnTitle}>Resources</h4>
              <a href="#how-it-works" className={styles.footerLink}>
                How it works
              </a>
              <a href="#" className={styles.footerLink}>
                Beta notes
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
