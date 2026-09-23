# Note2Mind Backend

TypeScript Express backend for the Note2Mind student note-to-mindmap app.

## Stack

- Node.js + Express
- PostgreSQL + Prisma
- JWT access/refresh authentication
- Cloudflare R2 private document storage (the AWS SDK is used purely as an S3 client)
- pg-boss background processing, running on the same PostgreSQL database
- Gemini via `@google/genai`
- PDF extraction with `pdf-parse`
- DOCX extraction with `mammoth`

There is no Redis and no separate worker process. The API process owns the queue.

## Local Setup

You need a reachable PostgreSQL database (Neon) and an R2 bucket. There is nothing to start locally.

```bash
cd backend
cp .env.example .env
pnpm install
pnpm run check:setup
pnpm run prisma:deploy
pnpm run dev
```

`check:setup` verifies the database, the job queue, and R2 independently, and reports which values in `.env` are still placeholders.

## Important Scripts

```bash
pnpm run dev              # API server (starts the job queue too)
pnpm run check:setup      # Verify database, queue, and R2 connectivity
pnpm run build            # Prisma generate + TypeScript build
pnpm run typecheck        # TypeScript validation
pnpm run prisma:validate  # Prisma schema validation
pnpm run prisma:deploy    # Apply migrations to an existing database
pnpm run prisma:migrate   # Create/apply migrations during development
```

## MVP Flow

1. User registers or logs in.
2. User uploads a TXT, PDF, or DOCX file to `POST /api/v1/documents/upload`.
3. API stores the file in R2 and creates a document + processing job, then enqueues the job with pg-boss.
4. The response returns immediately while a background drain picks the job up.
5. The drain downloads the file, extracts text, cleans it, and sends structured generation prompts to Gemini.
6. The drain stores the mind map, summary, flashcards, quiz, and usage log in PostgreSQL.
7. Frontend polls `GET /api/v1/documents/:id/status`.
8. Frontend fetches generated assets when status is `COMPLETED`.

## Job Queue

`src/workers/job-queue.ts` owns the queue. It uses pg-boss rather than Redis, and it never polls on a timer faster than `JOB_SWEEP_INTERVAL_MINUTES` (minimum 6).

- `enqueueDocumentJob()` writes a job row during upload.
- `triggerDrain()` processes everything ready right now, without blocking the HTTP response.
- `startJobSweep()` runs on an interval to retry failures and fail documents that can never finish.

This shape exists to keep the database able to suspend, which is what keeps it on Neon's free plan. See the root README for the reasoning.

Two details worth knowing before changing this code:

- pg-boss connects through `DIRECT_URL`, not `DATABASE_URL`. It needs session-level locking, which PgBouncer's transaction pooling mode breaks.
- pg-boss is published as ESM only. Because this package compiles to CommonJS, it is loaded with a dynamic `import()` inside `getBoss()`, and the type import carries a `resolution-mode` attribute. Removing either will break the build.

## Core Routes

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
GET  /api/v1/auth/me

POST   /api/v1/documents/upload
GET    /api/v1/documents
GET    /api/v1/documents/:id
GET    /api/v1/documents/:id/status
POST   /api/v1/documents/:id/reprocess
DELETE /api/v1/documents/:id

GET /api/v1/documents/:id/mindmap
GET /api/v1/documents/:id/summary
GET /api/v1/documents/:id/flashcards
GET /api/v1/documents/:id/quizzes
```
