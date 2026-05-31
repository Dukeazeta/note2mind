# Note2Mind Frontend

This is the Next.js web app for Note2Mind. It handles authentication, document upload, document status polling, and the study interfaces for generated mind maps, summaries, flashcards, and quizzes.

## Stack

- Next.js 16 App Router
- React 19
- TypeScript
- TanStack Query
- Zustand
- React Flow
- Framer Motion

## Local Setup

From the repository root:

```bash
pnpm install
cp frontend/.env.example frontend/.env
pnpm dev:frontend
```

The app runs on `http://localhost:3000`.

The backend API URL is read from:

```text
NEXT_PUBLIC_API_URL
```

By default, it points to `http://localhost:4000`.

## Scripts

Run these from the repository root:

```bash
pnpm dev:frontend
pnpm lint
pnpm build
```

Or from this folder:

```bash
pnpm dev
pnpm lint
pnpm build
```

## Main Areas

- `app/page.tsx` public landing page
- `app/(auth)` login and registration routes
- `app/(app)/dashboard` authenticated document dashboard
- `app/(app)/documents/[id]` document detail and study routes
- `lib/api-client.ts` shared API client
- `lib/api` typed API functions
- `stores/auth.store.ts` persisted auth state
- `hooks/useDocuments.ts` document query hooks

## Backend Contract

The frontend expects the backend routes to be mounted under `/api/v1`.

Important details:

- Uploads use multipart field name `file`.
- Status polling expects `{ documentId, status, progress, currentStep, errorMessage }`.
- Auth refresh expects `{ user, accessToken, refreshToken }`.
- Error responses should use `{ error: { code, message, details? } }`.
