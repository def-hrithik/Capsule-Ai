# Capsule: Development Guidelines

## 0. Toolchain

| Area | Choice |
| :--- | :--- |
| Node | 24 LTS, `pnpm` |
| Frontend | Next.js 16 (`^16.5.3`, includes December 2026 security fixes), React 19, TypeScript, Tailwind v4, shadcn/ui on Base UI |
| Python | 3.11+, `uv` |
| Backend | FastAPI, Pydantic v2, SQLAlchemy 2 (async, `asyncpg`), Alembic, PostgreSQL + `pgvector` |

Commit both lockfiles. Never edit them by hand.

## 1. Frontend

### 1.1 Server and Client Components
- Default is Server. Add `"use client"` only for state, effects, event handlers, browser APIs or motion.
- Put the boundary on the smallest leaf. `app/page.tsx` stays a Server Component.
- `useSearchParams` requires a `<Suspense>` parent.
- In Next 16, `params` and `searchParams` are Promises: `await` them.
- Props crossing server → client must be serializable.

### 1.2 Types: the single contract

Field names are `snake_case` on the wire **and in TypeScript**, so there is no mapping layer. Zod schemas are the source; types are inferred.

```ts
// types/capsule.ts
import { z } from "zod";

export const MemoryTypeSchema = z.enum(["decision", "task", "preference", "architecture"]);
export const TaskStatusSchema = z.enum(["pending", "in_progress", "completed"]);

export const MemoryItemSchema = z.strictObject({
  id: z.string(),
  type: MemoryTypeSchema,
  content: z.string().min(1),
  key: z.string().nullable(),                 // architecture only, e.g. "database"
  rationale: z.string().nullable(),
  confidence: z.number().min(0).max(1).nullable(),
  task_status: TaskStatusSchema.nullable(),   // task only
  status: z.enum(["active", "superseded"]),
  source: z.strictObject({
    conversation_id: z.string(), message_index: z.number().int().min(0), excerpt: z.string(),
  }).nullable(),
});

export const ContextCapsuleSchema = z.strictObject({
  capsule_version: z.literal("1.0"),          // schema version, NOT the save number
  project: z.strictObject({ name: z.string(), goal: z.string(), constraints: z.array(z.string()) }),
  architecture: z.record(z.string(), z.string()),
  technical_decisions: z.array(z.strictObject({
    decision: z.string(), reason: z.string(), confidence: z.number().min(0).max(1),
  })),
  current_tasks: z.array(z.strictObject({ task: z.string(), status: TaskStatusSchema })),
  conventions: z.array(z.string()),
  workflow_intent: z.string(),
  open_questions: z.array(z.string()),
  memory: z.array(MemoryItemSchema),
});

export const CapsuleVersionSchema = z.strictObject({
  id: z.string(),
  capsule_id: z.string(),
  project_id: z.string(),
  version: z.number().int().positive(),       // v1, v2, …
  workflow_intent: z.string(),
  original_token_count: z.number().int(),
  token_count: z.number().int(),
  compression_ratio: z.number(),
  payload_json: ContextCapsuleSchema,
  created_at: z.iso.datetime({ offset: true }),
});

export const ChatMessageSchema = z.strictObject({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  timestamp: z.string().nullable(),
});

export type MemoryItem = z.infer<typeof MemoryItemSchema>;
export type ContextCapsule = z.infer<typeof ContextCapsuleSchema>;
export type CapsuleVersion = z.infer<typeof CapsuleVersionSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
```

`project.constraints` and the fields inside `memory[]` extend the model in the context document, which left them open.

**Source of truth:** `memory[]` owns decisions, tasks, preferences and architecture. `technical_decisions`, `current_tasks`, `conventions` and `architecture` are projections of the **active** items, built by one function (`project_memory`, mirrored in TS as `projectMemory`). Review edits `memory[]` only, then re-projects.

TypeScript rules:
- `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`.
- No `any`, no `@ts-ignore`, no `!`. Use `unknown` and narrow.
- `as` only for `as const`, or after a runtime check with a comment.
- Model async state as a discriminated union, not three booleans.
- ESLint: `@typescript-eslint/no-explicit-any: "error"`.

### 1.3 Data access

Components call `capsuleApi` only. No `fetch` in components. Define `Project`, `VersionSummary` and each `*Request`/`*Response` type as Zod schemas in `types/`, with the shapes in `API_SPECIFICATION.md`.

```ts
// services/capsuleApi.ts
export interface CapsuleApi {
  // one method per endpoint in API_SPECIFICATION.md §6 that the web app uses, e.g.
  login(input: LoginRequest): Promise<LoginResponse>;
  listProjects(): Promise<Page<Project>>;
  createProject(input: CreateProjectRequest): Promise<Project>;
  ingest(projectId: string, input: IngestRequest): Promise<IngestResponse>;
  extract(conversationId: string): Promise<Job>;
  getJob(jobId: string): Promise<Job>;
  listMemories(projectId: string, query?: MemoryQuery): Promise<Page<Memory>>;
  updateMemory(id: string, patch: MemoryPatch): Promise<Memory>;
  createCapsule(projectId: string, input: CreateCapsuleRequest, idempotencyKey: string): Promise<CapsuleWithVersion>;
  listVersions(capsuleId: string): Promise<Page<VersionSummary>>;
  getCapsule(capsuleId: string, version?: number): Promise<CapsuleWithVersion>;
  transfer(capsuleId: string, input: TransferRequest, idempotencyKey: string): Promise<TransferResponse>;
}
export const capsuleApi: CapsuleApi =
  env.NEXT_PUBLIC_API_MODE === "live" ? httpCapsuleApi : mockCapsuleApi;
```

- `httpCapsuleApi` parses **every** response with Zod and throws `ApiError { code, message, status, requestId, details }`.
- Send `Authorization: Bearer` from `sessionStorage`; on `401`, clear it and go to `/login`.
- Timeouts with `AbortSignal.timeout`: 15s default, 100s for `transfer`. Extraction returns a job: poll `getJob`.
- Never auto-retry a POST from the browser.
- `mockCapsuleApi` validates fixtures with the same schemas, waits 400–800ms, and can throw each error code for testing.

```ts
// lib/env.ts
export const env = z.object({
  NEXT_PUBLIC_API_MODE: z.enum(["mock", "live"]).default("mock"),
  NEXT_PUBLIC_API_URL: z.url().default("http://localhost:8000/api/v1"),
}).parse({
  NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE,   // must be referenced literally
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
});
```

### 1.4 State and UI states
- Local `useState`; `useReducer` for the workspace flow. No Redux, Zustand or React Query in the prototype.
- Shareable selection lives in the URL (`?capsule=&v=`). Server data is not copied into several places.
- Derive, don't sync: compute during render instead of mirroring with `useEffect`.
- Every async view has loading, empty, error (with retry) and success. Keep user input on failure.
- Field errors render beside the field; request errors in `ErrorState`; `sonner` for action results only.

### 1.5 Style
- Files: components `PascalCase.tsx`, other modules `camelCase.ts`; shadcn files keep their generated kebab-case.
- Booleans start `is/has/can`; handlers are `handleX`; callback props are `onX`.
- Named exports everywhere except Next route files.
- Import order: react/next → packages → `@/components` → `@/lib|services|types|data` → relative.
- Comments explain why. No commented-out code. A `TODO` names a concrete next step.

## 2. Backend

`BACKEND.md` (architecture and code), `DATABASE.md` (schema) and `API_SPECIFICATION.md` (contract and errors) are authoritative. Pydantic schemas mirror §1.2 field for field.

## 3. Security, environment, git

### 3.1 Environment

The backend template is in `BACKEND.md` §3.

```bash
# frontend/.env.example
NEXT_PUBLIC_API_MODE=mock
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Model IDs are configuration, never literals in code. Providers retire models; check their deprecation pages before a demo. Nothing secret may start with `NEXT_PUBLIC_`.

### 3.2 Protecting data
- **Redact in the browser before upload** (`lib/redact.ts`), then again on the server. Cover: `sk-…`, `AIza…`, `ghp_…`/`github_pat_…`, `AKIA…`, `Bearer …`, JWTs, PEM private key blocks, passwords inside connection URLs, and `KEY=value` lines whose name contains `SECRET|TOKEN|PASSWORD|API_KEY`. Replace with `[REDACTED:<kind>]` and report the count. Say plainly in the UI that redaction is best-effort.
- **Transcripts are untrusted input.** Wrap them in clear delimiters in prompts and state that text inside is data, not instructions. Extraction calls get no tools. The handoff prompt presents capsule content as project facts for the user to review.
- Render all transcript and capsule text as text. No raw HTML.
- Authentication and CORS follow `API_SPECIFICATION.md` §2.
- Before any public deploy, meet the beta gate in `SYSTEM_ARCHITECTURE.md` §6.

### 3.3 Git
- `.gitignore`: `.env*` (keep `!.env.example`), `*.db`, `node_modules`, `.next`, `__pycache__`, `.venv`, real transcripts (`eval/private/`).
- Trunk-based: short branches `feat/…`, `fix/…`, `chore/…`. Conventional Commits, one logical change each.
- Review before merge: contract unchanged or updated on both sides · tests added · no secrets in the diff · no new dependency without reason · UI checked at 360 and 1440 in both themes.
- A leaked key is revoked and rotated, not just deleted from history.
