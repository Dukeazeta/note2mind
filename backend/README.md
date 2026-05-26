# Note2Mind Backend

TypeScript Express backend for the Note2Mind student note-to-mindmap app.

## Stack

- Node.js + Express
- PostgreSQL + Prisma
- JWT access/refresh authentication
- AWS S3 private document storage
- BullMQ + Redis background processing
- Gemini via `@google/genai`
- PDF extraction with `pdf-parse`
- DOCX extraction with `mammoth`

## Local Setup

```bash
cd backend
cp .env.example .env
pnpm install
docker compose up -d
pnpm run prisma:migrate
pnpm run dev
```

In another terminal:

```bash
cd backend
pnpm run worker:dev
```

## Important Scripts

```bash
pnpm run dev              # API server
pnpm run worker:dev       # BullMQ document worker
pnpm run build            # Prisma generate + TypeScript build
pnpm run typecheck        # TypeScript validation
pnpm run prisma:validate  # Prisma schema validation
```

## MVP Flow

1. User registers or logs in.
2. User uploads a TXT, PDF, or DOCX file to `POST /api/v1/documents/upload`.
3. API stores the file in S3 and creates a document + processing job.
4. Worker downloads the file, extracts text, cleans it, and sends structured generation prompts to Gemini.
5. Worker stores the mind map, summary, flashcards, quiz, and usage log in PostgreSQL.
6. Frontend polls `GET /api/v1/documents/:id/status`.
7. Frontend fetches generated assets when status is `COMPLETED`.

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
