# Note2Mind Work Tracker

Last updated: 2026-05-27

## Backend

### Done

- Created a dedicated `backend/` Node.js + Express + TypeScript service.
- Added Prisma/PostgreSQL schema for users, refresh tokens, documents, processing jobs, extracted text, mind maps, summaries, flashcards, quizzes, quiz questions, and AI usage logs.
- Added JWT auth endpoints:
  - `POST /api/v1/auth/register`
  - `POST /api/v1/auth/login`
  - `POST /api/v1/auth/refresh`
  - `POST /api/v1/auth/logout`
  - `GET /api/v1/auth/me`
- Added protected document endpoints for upload, list, detail, status, reprocess, delete, and generated study assets.
- Added AWS S3 file-storage service for private document uploads/downloads.
- Added TXT/PDF/DOCX text extraction with cleaning and word-counting.
- Added Gemini service using `@google/genai` with structured JSON output validation through Zod.
- Added BullMQ/Redis worker pipeline for long-running document processing.
- Added Docker Compose config for local PostgreSQL and Redis.
- Chose Supabase as the database alternative because Docker Desktop is not working on this machine.
- Added Supabase `DATABASE_URL` and `DIRECT_URL` support to Prisma.
- Synced the current Prisma schema to Supabase Postgres.
- Created baseline migration `20260526102000_init` and marked it as applied.
- Configured Upstash Redis TLS connection in ignored `backend/.env` for BullMQ/ioredis.
- Verified Upstash Redis with `PING`.
- Verified AWS S3 with write/read/delete smoke test.
- Generated strong local JWT access/refresh secrets in ignored `backend/.env`.
- Added runtime Web Crypto polyfill for the AWS SDK under this Node version.
- Verified backend API boot on `http://localhost:4000`.
- Verified auth registration against Supabase.
- Fixed Supabase pooled-connection worker failure by replacing the long interactive Prisma transaction with shorter result persistence writes.
- Verified full end-to-end TXT upload processing:
  - upload accepted
  - file stored in S3
  - BullMQ job picked up by worker
  - text extracted
  - Gemini generated study assets
  - results saved to Supabase
  - status reached `COMPLETED`
  - summary, mind map, flashcards, and quiz APIs returned generated data
- Verified DOCX upload/extraction at runtime from user testing.
- Switched the repo to a pnpm workspace with root `package.json`, `pnpm-workspace.yaml`, and `pnpm-lock.yaml`.
- Removed npm lockfile usage for the backend.
- Fixed backend TypeScript validation under pnpm.
- Updated Gemini mind map schema and prompt to generate per-node `keyPoints` and `references` arrays.
- Updated Zod validation schema (`mindMapNodeSchema`) to accept `keyPoints` and `references` as optional arrays with defaults.
- Verified:
  - `pnpm --filter backend prisma:validate`
  - `pnpm --filter backend typecheck`
  - `pnpm --filter backend build`

### Needs To Do

- Keep future database changes in Prisma migrations now that the Supabase baseline migration is recorded.
- Run end-to-end upload tests for PDF files.
- Add automated API tests for auth, upload validation, document ownership, and status/result endpoints.
- Add rate limiting for auth/upload/AI-heavy routes.
- Improve refresh-token handling later with HTTP-only cookies for stronger browser security.

### Current Blocker

- PDF extraction still needs real-file runtime verification.
- Docker Desktop is stuck in `starting`, so Docker-based Postgres/Redis remains unavailable.

## Frontend

### Done By Frontend Engineer

- Created a Next.js 16 (App Router) frontend inside `frontend/`.
- Design system: Together.ai-inspired CSS custom properties in `globals.css` and `components.css`.
  - Fonts: Geist + Geist Mono (self-hosted via `@fontsource-variable`).
  - Color tokens: dark navy canvas, off-black ink (#0a0a0a), 3-stop brand gradient (orange/magenta/periwinkle), mint accent.
  - Component styles: buttons, cards, inputs, badges, skeleton loaders, toasts, modals, progress bars, tabs, drop zones, status indicators.
- Auth screens: split-screen login and register with Zustand-driven guard redirects.
- Authenticated app layout: floating dark nav pill with mobile hamburger overlay.
- Dashboard: dark hero band, upload modal with drag-drop + file validation (TXT/PDF/DOCX, 20 MB cap), document card grid with status badges, delete confirmation dialog, empty state.
- Document detail: dark header, tab navigation (mind map / summary / flashcards / quiz), processing progress visualization (polled every 2 s via TanStack Query), failed state with reprocess CTA.
- Mind map: full-screen React Flow canvas with custom node types (root/topic/subtopic/concept), hierarchical tree layout, bezier curved edges (animated gradient for root connections), mini-map, zoom controls. Clickable nodes open a slide-out detail panel showing summary, key points, source references, and connected topics.
- Summary: short summary card with mint accent border, numbered key points with staggered reveal, expandable long summary.
- Flashcards: card flip animation (Framer Motion spring), keyboard navigation, difficulty filter, shuffle mode, progress tracking.
- Quiz: one-question-at-a-time flow, option selection states, explanation reveal, results screen with score percentage and difficulty breakdown.
- API layer: thin fetch wrapper with automatic 401 → token refresh → retry, file upload helper, typed functions for all auth and document endpoints.
- State: Zustand auth store persisted to localStorage, TanStack Query hooks with conditional polling and cache invalidation.

### Fixed During Review (2026-05-26)

- Migrated all 6 `styled-jsx` blocks to CSS modules — styled-jsx does not work with Next.js 16 React Compiler / Turbopack.
  - `(auth)/auth.module.css` — auth layout + login/register form styles
  - `(app)/app.module.css` — app navigation shell
  - `(app)/dashboard/dashboard.module.css` — dashboard hero, document grid, card styles
  - `(app)/documents/[id]/mindmap/mindmap.module.css` — mind map nodes, detail panel, connected pills
- Added global `@keyframes spin` to `components.css` (previously only in styled-jsx).
- Enhanced mind map node component: Handles (source/target) for React Flow edges, hover expand hint icon, selection highlight ring.
- Added mind map detail panel: slide-out panel on node click with summary, key points, references from material, connected topic pills for navigation.
- Extended `MindMapNode` TypeScript type with optional `keyPoints` and `references` arrays.
- Removed `ConnectionLineType` import that doesn't exist in installed @xyflow/react version (using `type: 'default'` bezier edges instead).

### Verified (2026-05-27)

- All 9 routes confirmed:
  - Static: `/`, `/_not-found`, `/dashboard`, `/login`, `/register`
  - Dynamic: `/documents/[id]`, `/documents/[id]/flashcards`, `/documents/[id]/mindmap`, `/documents/[id]/quiz`
- No `style jsx` usage remaining in any `.tsx` file.
- All component styles use CSS modules or global `components.css` classes.

### What Backend Needs To Know

1. **CORS alignment confirmed**: Frontend dev server runs on `http://localhost:3000` (Next.js default). Backend `FRONTEND_ORIGIN` defaults to the same. No changes needed.
2. **API base**: Frontend calls `NEXT_PUBLIC_API_URL` (`http://localhost:4000`). Backend `PORT` defaults to `4000`. Aligned.
3. **Endpoint contract**: Frontend API client calls these exact paths (all under `/api/v1`):
   - Auth: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
   - Documents: `POST /documents/upload` (multipart), `GET /documents`, `GET /documents/:id`, `GET /documents/:id/status`, `POST /documents/:id/reprocess`, `DELETE /documents/:id`
   - Assets: `GET /documents/:id/mindmap`, `GET /documents/:id/summary`, `GET /documents/:id/flashcards`, `GET /documents/:id/quizzes`
4. **Upload field name**: Frontend sends the file as a FormData field named `file`. Backend multer must expect the same field name.
5. **Token refresh flow**: On 401, frontend auto-calls `POST /auth/refresh` with `{ refreshToken }` in the JSON body. Expects `{ user, accessToken, refreshToken }` back. If refresh also 401s, frontend clears auth and redirects to `/login`.
6. **Status polling**: Frontend polls `GET /documents/:id/status` every 2 seconds while status is not `COMPLETED` or `FAILED`. Expected response shape: `{ documentId, status, progress, currentStep, errorMessage }`. `progress` should be 0–100 numeric.
7. **Mind map data shape**: Frontend now expects `data.nodes[]` with `{ id, type, label, level, summary, keyPoints?: string[], references?: string[] }` and `data.edges[]` with `{ source, target, label }`. The `type` field should be one of: `root`, `topic`, `subtopic`, `concept`. The `keyPoints` and `references` fields are optional — the detail panel gracefully handles missing data.
8. **Quiz data shape**: Frontend expects `questions[]` with `{ id, question, options: string[], correctAnswer: string, explanation, difficulty }`. `correctAnswer` must exactly match one of the `options` strings.
9. **Error response shape**: Frontend parses `{ error: { code, message, details? } }`. Known codes handled: `AUTH_INVALID_CREDENTIALS`, `AUTH_EMAIL_TAKEN`, `VALIDATION_ERROR`.

### In Progress

- **Landing page**: Building a proper public marketing landing page at `/` instead of the current redirect-only page.
- **Mobile optimization**: Auditing and fixing responsive layout issues across all pages.

### Needs To Do

- **Landing page**: Full public marketing page with hero, features, how-it-works, social proof, CTA
- **Mobile optimization**: Full responsive audit and fixes
- **Integration testing**:
  - Auth flow end-to-end in browser (register → login → token refresh → logout)
  - Document upload against real S3
  - Status polling during a real worker job
  - Rendered summary, flashcards, and quiz from real Gemini output
- **Error resilience**:
  - Surface specific backend error messages in the UI for Gemini failures, S3 download failures, extraction failures
  - Handle network-down and timeout scenarios gracefully
- **Token security**:
  - Move refresh tokens from localStorage to HTTP-only cookies when backend adds `Set-Cookie` support
- **Testing**:
  - Add frontend unit tests for API client behavior, auth store, and document hooks
  - Add Playwright/Cypress E2E tests for auth flow, upload, and study asset rendering
- **Cleanup**:
  - Remove unused default Next.js public assets (vercel.svg, etc.)
  - Add `react-hook-form` + `zod` validation to auth forms (currently using basic state validation)

## Repo And Tooling

### Done

- Added root pnpm workspace config.
- Added root `.gitignore` rules for:
  - root `node_modules`
  - nested `node_modules`
  - `.next`
  - `dist`
  - env files
  - coverage/tmp/upload folders
- Added VS Code workspace settings to hide ignored/generated folders.

### Needs To Do

- Keep this file updated after every meaningful backend/frontend work session.
- Use `pnpm.cmd` from PowerShell on this Windows machine if `pnpm` is blocked by execution policy.
