# Note2Mind

Note2Mind is a full-stack study tool that turns uploaded notes into structured learning assets. A user can upload a TXT, PDF, or DOCX file, then the backend extracts the text, sends it through Gemini, and stores generated summaries, mind maps, flashcards, and quizzes for review in the web app.

The project is built as a pnpm workspace with a Next.js frontend and a TypeScript Express backend.

## Features

- Email/password authentication with JWT access and refresh tokens
- Document upload for TXT, PDF, and DOCX files
- Private document storage through S3-compatible object storage
- Background document processing with BullMQ and Redis
- Text extraction and cleanup before AI processing
- Gemini-powered generation of:
  - Mind maps
  - Short and long summaries
  - Key points
  - Flashcards
  - Quizzes with answers and explanations
- PostgreSQL persistence through Prisma
- Authenticated dashboard for uploaded documents
- Study views for mind maps, summaries, flashcards, and quizzes

## Tech Stack

### Frontend

- Next.js 16 App Router
- React 19
- TypeScript
- TanStack Query
- Zustand
- React Flow
- Framer Motion

### Backend

- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL
- Redis
- BullMQ
- AWS S3 SDK
- Gemini via `@google/genai`
- Zod

## Repository Structure

```text
note2mind/
  backend/      Express API, Prisma schema, workers, document processing
  frontend/     Next.js web application
  package.json  Root workspace scripts
```

## Prerequisites

- Node.js
- pnpm
- PostgreSQL
- Redis
- An S3-compatible bucket
- Gemini API key

For local development, `backend/docker-compose.yml` can start PostgreSQL and Redis if Docker is available.

## Getting Started

Install dependencies from the repository root:

```bash
pnpm install
```

Create environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Update `backend/.env` with your database, Redis, S3, JWT, and Gemini values.

Update `frontend/.env` if your backend is not running on `http://localhost:4000`.

If you are using the local Docker services:

```bash
cd backend
docker compose up -d
cd ..
```

Run the database migration:

```bash
pnpm prisma:migrate
```

Start the backend API:

```bash
pnpm dev:backend
```

Start the document worker in another terminal:

```bash
pnpm dev:worker
```

Start the frontend in another terminal:

```bash
pnpm dev:frontend
```

Open `http://localhost:3000`.

## Environment Variables

Backend variables are documented in `backend/.env.example`.

Important backend values:

```text
PORT
FRONTEND_ORIGIN
DATABASE_URL
DIRECT_URL
REDIS_URL
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
AWS_REGION
AWS_S3_BUCKET
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
GEMINI_API_KEY
GEMINI_DEFAULT_MODEL
GEMINI_STRONG_MODEL
```

Frontend variables are documented in `frontend/.env.example`.

Important frontend value:

```text
NEXT_PUBLIC_API_URL
```

## Scripts

Run these from the repository root:

```bash
pnpm dev:frontend      # Start the Next.js app
pnpm dev:backend       # Start the Express API
pnpm dev:worker        # Start the BullMQ document worker
pnpm build             # Build all workspace packages
pnpm typecheck         # Type-check the backend
pnpm lint              # Lint the frontend
pnpm prisma:validate   # Validate the Prisma schema
pnpm prisma:migrate    # Run Prisma migrations
```

## API Overview

All backend routes are mounted under `/api/v1`.

Auth:

```text
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
GET  /auth/me
```

Documents:

```text
POST   /documents/upload
GET    /documents
GET    /documents/:id
GET    /documents/:id/status
POST   /documents/:id/reprocess
DELETE /documents/:id
```

Generated study assets:

```text
GET /documents/:id/mindmap
GET /documents/:id/summary
GET /documents/:id/flashcards
GET /documents/:id/quizzes
```

## Development Notes

- The frontend sends uploaded files with the multipart field name `file`.
- The backend stores uploaded files privately, then processes them asynchronously through the worker.
- The frontend polls document status while processing is still running.
- Generated AI output is validated before being persisted.
- Keep future database changes in Prisma migrations.

## Current Limitations

- Automated test coverage is still limited.
- PDF extraction should be tested against more real-world PDF files.
- Refresh tokens are currently handled by the JSON API flow; HTTP-only cookie support would be a stronger production option.
- Rate limiting should be added before exposing AI-heavy routes publicly.

## Contributing

Contributions are welcome. Before opening a pull request:

1. Keep changes focused.
2. Run the relevant validation commands.
3. Include migrations for schema changes.
4. Do not commit `.env` files or secrets.

## License

MIT
