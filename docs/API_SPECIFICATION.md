# Capsule: API Specification

The only contract between the Next.js app, the future Chrome extension and FastAPI. Entity and field names here match `DATABASE.md`, `BACKEND.md` and `SYSTEM_ARCHITECTURE.md`.

## 1. Conventions

- **Base URL:** `http://localhost:8000/api/v1`. All paths below are relative to it. Breaking changes go to `/api/v2`; adding optional response fields is not breaking (but update the strict client schemas in the same commit).
- **Casing:** `snake_case` in JSON. It matches the `ContextCapsule` model, Python and PostgreSQL, so no layer converts names.
- **IDs:** UUIDv4 strings. **Timestamps:** ISO-8601 UTC with `Z`, e.g. `2026-12-24T09:30:00Z`.
- **Content type:** `application/json; charset=utf-8`, except Markdown export.
- **Null vs absent:** responses include every field, using `null`. In `PATCH`, an absent field is unchanged; `null` clears a nullable field.
- **Unknown request fields** are rejected (`422`).
- Every response carries `X-Request-ID`.
- **Max body:** 10 MB (`413`).

## 2. Authentication and CORS

Every endpoint except `GET /health`, `POST /auth/register` and `POST /auth/login` requires `Authorization: Bearer <token>`.

| Token | Issued by | Lifetime | Used by |
| :--- | :--- | :--- | :--- |
| Access JWT (HS256; `sub`, `iat`, `exp`, `jti`) | `POST /auth/login` | 12 h, no refresh | Web app (`sessionStorage`) |
| API token (`cap_` + 43 random chars; stored only as SHA-256) | `POST /auth/tokens` | 90 days, revocable | Extension (`chrome.storage.local`) |

API tokens get `403` on: managing tokens, deleting projects or conversations. No cookies, so no CSRF surface. A resource owned by another user returns `404`, never `403`.

**CORS**

| Setting | Value |
| :--- | :--- |
| Origins | Exact list from `CORS_ORIGINS` (`http://localhost:3000`) |
| Extension, development | `allow_origin_regex = chrome-extension://[a-p]{32}` |
| Extension, production | Exact `chrome-extension://<CHROME_EXTENSION_ID>` only |
| Methods | `GET, POST, PATCH, DELETE, OPTIONS` |
| Request headers | `Authorization, Content-Type, Idempotency-Key, X-Request-ID` |
| Exposed headers | `X-Request-ID, Retry-After, Location, Content-Disposition` |
| Credentials | `false` |

`chrome-extension://*` is not a valid CORS origin value; use the regex in development. Extension **content scripts** are subject to the host page's origin, so all API calls go through the service worker.

## 3. Errors

```json
{
  "code": "validation_error",
  "message": "workflow_intent must not be empty.",
  "details": [{ "field": "workflow_intent", "issue": "min_length" }],
  "request_id": "6f1c2e0a-8b1d-4c55-9a3e-2b7d5f0c9a11"
}
```

`details` is always an array and never echoes submitted content.

| HTTP | `code` | When |
| :--- | :--- | :--- |
| 400 | `bad_request`, `invalid_transcript` | Malformed JSON, unreadable export |
| 401 | `unauthorized` | Missing, invalid, expired or revoked token; wrong password |
| 403 | `forbidden` | Token type not allowed; registration disabled |
| 404 | `not_found` | Missing or not yours |
| 409 | `conflict`, `version_conflict` | Duplicate email or name; stale `base_version`; idempotency clash |
| 413 | `payload_too_large` | Over 10 MB |
| 422 | `validation_error` | Field rules |
| 429 | `rate_limited`, `provider_rate_limited` | Our limit or the vendor's; send `Retry-After` |
| 500 | `internal_error` | Unhandled |
| 502 | `provider_error`, `extraction_failed` | Vendor failure or unusable output |
| 504 | `provider_timeout` | Vendor timeout |

**Rate limits per minute:** 10 per IP on register/login, 20 per user on extract, search and transfer, 120 per user otherwise.

## 4. Shared objects

```jsonc
// ContextCapsule
{
  "capsule_version": "1.0",                 // payload SCHEMA version, not v1/v2
  "project": { "name": "E-Commerce Platform", "goal": "Build scalable commerce API", "constraints": [] },
  "architecture": { "database": "PostgreSQL" },        // the "stack"
  "technical_decisions": [{ "decision": "Use PostgreSQL", "reason": "Transactional consistency", "confidence": 0.96 }],
  "current_tasks": [{ "task": "Implement payment processing", "status": "pending" }],
  "conventions": ["Use TypeScript"],
  "workflow_intent": "Implement Stripe payment flow",
  "open_questions": [],
  "memory": [MemoryItem]
}
// MemoryItem
{ "id": "uuid", "type": "decision", "content": "Use PostgreSQL", "key": null,
  "rationale": "Transactional consistency", "confidence": 0.96, "task_status": null,
  "status": "active",
  "source": { "conversation_id": "uuid", "message_index": 14, "excerpt": "Let's go with Postgres" } }
```

- `type`: `decision | task | preference | architecture`. `key` is set only for `architecture`; `task_status` (`pending | in_progress | completed`) only for `task`. `rationale`, `confidence`, `source` may be `null`.
- `technical_decisions`, `current_tasks`, `conventions` (from `preference`) and `architecture` are **projections of active `memory` items**, built by the server. A missing `rationale` or `confidence` projects as `""` and `0`.

```jsonc
// Memory (resource) = MemoryItem plus:
{ "project_id": "uuid", "importance": 0.9, "user_edited": false,
  "created_at": "…", "updated_at": "…" }      // status may also be "archived"

// Project
{ "id": "uuid", "name": "…", "description": null, "goal": "", "constraints": [],
  "open_questions": [], "workflow_intent": "", "created_at": "…", "updated_at": "…" }

// Conversation
{ "id": "uuid", "project_id": "uuid", "title": "…", "source_provider": "openai",
  "source_format": "paste", "message_count": 84, "token_count": 42000,
  "redaction_count": 0, "created_at": "…" }

// Job
{ "id": "uuid", "type": "extraction", "status": "running", "project_id": "uuid",
  "conversation_id": "uuid", "progress": { "chunks_done": 2, "chunks_total": 6 },
  "result": null, "error": null, "created_at": "…", "finished_at": null }

// Capsule
{ "id": "uuid", "project_id": "uuid", "name": "Main", "latest_version": 2,
  "created_at": "…", "updated_at": "…" }

// CapsuleVersion
{ "id": "uuid", "capsule_id": "uuid", "project_id": "uuid", "version": 2,
  "workflow_intent": "…", "original_token_count": 42000, "token_count": 5100,
  "compression_ratio": 8.24, "payload_json": ContextCapsule, "created_at": "…" }
```

**Providers:** `source_provider` is `openai | gemini | anthropic | deepseek | other`. `target_provider` is `openai | gemini`. The UI may label `openai` as "ChatGPT".

## 5. Pagination and retries

**Limit/offset** (`?limit=20&offset=0`, max 100): data sets are small and it is simple to build. Lists return `{ "items": [], "total": 0, "limit": 20, "offset": 0 }`, newest first unless stated.

| Operation | Safe retry rule |
| :--- | :--- |
| `GET` | Retry freely with backoff |
| Ingest | Deduplicated by SHA-256 of normalized messages per project: repeat returns `200` with the existing conversation |
| Extract | One active job per conversation: repeat returns that job. A succeeded job is returned unless `force` |
| Create capsule, `PATCH` capsule, transfer | Send `Idempotency-Key: <uuid>`. Same key and body replays the stored response for 24 h; same key with another body, or still in progress, returns `409` |
| `DELETE` | Repeat returns `404`; treat as done |

## 6. Endpoint reference

| Method | Path | Success |
| :--- | :--- | :--- |
| GET | `/health` | 200 |
| POST | `/auth/register`, `/auth/login` | 201, 200 |
| GET | `/auth/me` | 200 |
| POST, GET, DELETE | `/auth/tokens`, `/auth/tokens/{id}` | 201, 200, 204 |
| POST, GET | `/projects` | 201, 200 |
| GET, PATCH, DELETE | `/projects/{id}` | 200, 200, 204 |
| POST | `/projects/{id}/conversations/ingest` | 201 or 200 |
| GET | `/projects/{id}/conversations` | 200 |
| GET, DELETE | `/conversations/{id}` | 200, 204 |
| POST | `/conversations/{id}/extract` | 202 or 200 |
| GET | `/jobs/{id}` | 200 |
| GET | `/projects/{id}/memories` | 200 |
| POST | `/projects/{id}/memories/search` | 200 |
| PATCH, DELETE | `/memories/{id}` | 200, 204 |
| POST, GET | `/projects/{id}/capsules` | 201, 200 |
| GET, PATCH | `/capsules/{id}` | 200, 200 or 201 |
| GET | `/capsules/{id}/versions` | 200 |
| GET | `/capsules/{id}/export` | 200 |
| POST | `/capsules/{id}/transfer` | 200 |

All authenticated endpoints can also return `401`, `429`, `500`; any with a path ID `404`; any with a body `400`, `413`, `422`. Only other statuses are listed below.

### Health
`GET /health` → `{ "status": "ok", "version": "0.1.0", "database": "ok" }`. If the database is down: `500` envelope.

### Auth

| Endpoint | Body and rules | Response | Errors |
| :--- | :--- | :--- | :--- |
| `POST /auth/register` | `email` (valid, ≤254, lowercased), `password` (10–128), `display_name?` (≤80) | `201 {id, email, display_name, created_at}` | 403 if `ALLOW_REGISTRATION=false`; 409 |
| `POST /auth/login` | `email`, `password` | `{access_token, token_type: "bearer", expires_in: 43200}` | 401 (same message for unknown email) |
| `GET /auth/me` | | `{id, email, display_name, created_at}` | |
| `POST /auth/tokens` | `name` (1–60) | `201 {id, name, token, token_prefix, expires_at}`; `token` shown once | 403 |
| `GET /auth/tokens` | | List of `{id, name, token_prefix, expires_at, last_used_at, created_at}` | 403 |
| `DELETE /auth/tokens/{id}` | | `204` | 403 |

### Projects

- `POST /projects`: `name` (1–120, unique per user), `description?` (≤2000), `goal?` (≤2000) → `201 Project`. `409`.
- `GET /projects`: `limit, offset` → list of `Project`.
- `GET /projects/{id}` → `Project` plus `counts {conversations, memories, capsules}`.
- `PATCH /projects/{id}`: any of `name, description, goal, constraints (≤50 strings), open_questions (≤50), workflow_intent (≤500)` → `Project`. `409`.
- `DELETE /projects/{id}` → `204`. Permanently removes conversations, memories, capsules, versions and transfer logs. `403` for API tokens.

### Conversations and ingestion

`POST /projects/{id}/conversations/ingest`

```json
{ "source_format": "paste", "source_provider": "openai", "title": "Payments planning",
  "content": "You: We need Stripe…\n\nChatGPT: …" }
```

| Field | Rules |
| :--- | :--- |
| `source_format` | `paste`, `chatgpt_export`, `messages` |
| `content` | paste: string. `chatgpt_export`: the JSON of **one** conversation object, as a string. `messages`: array of `{role, content, timestamp}` |
| `role` | `user`, `assistant`, `system` |
| `timestamp` | ISO-8601 or `null` |
| `title` | optional, ≤200; default from the first user message |

Response `201` (new) or `200` (duplicate): `{conversation: Conversation, warnings: [string], duplicate: boolean}`. Errors: `400 invalid_transcript`, `422` if empty or more than 5,000 messages.

- `GET /projects/{id}/conversations`: `limit, offset` → list of `Conversation`.
- `GET /conversations/{id}`: `message_limit` (default 200, max 500), `message_offset` → `Conversation` plus `messages: [{message_index, role, content, timestamp, token_count}]`.
- `DELETE /conversations/{id}`: `delete_memories` (default `false`) → `204`. Memories kept by default lose their link. **Existing capsule versions are immutable and still contain derived content**; delete the project to remove everything. `403` for API tokens.

### Extraction

`POST /conversations/{id}/extract` body `{ "force": false }` → `202 Job` with `Location: /api/v1/jobs/{id}` and `Retry-After: 2`, or `200 Job` if already succeeded.

`GET /jobs/{id}`: poll every 2 s, then every 5 s after 30 s. `status`: `queued | running | succeeded | failed`. On success:

```jsonc
"result": {
  "draft": ContextCapsule,          // project.goal, architecture, technical_decisions,
                                    // current_tasks, conventions, open_questions, workflow_intent
  "original_token_count": 42000,
  "extracted_token_count": 7800,    // rendered draft, before task scoping
  "warnings": []
}
```

On failure: `"error": {"code": "extraction_failed", "message": "…"}` (the job request itself still returns `200`). `draft` is a snapshot; current values come from the project and memory endpoints.

### Memories and retrieval

- `GET /projects/{id}/memories`: `type?` (repeatable), `status?` (default `active`), `task_status?`, `limit, offset` → list of `Memory`.
- `POST /projects/{id}/memories/search`:

```json
{ "workflow_intent": "Implement Stripe payment flow", "top_k": 12,
  "types": ["decision", "task"], "min_similarity": 0.0 }
```
`workflow_intent` 1–500; `top_k` 1–50 (default 12); `types` optional. Active memories only. Response `{items: [{memory: Memory, similarity: 0.83, score: 0.81}], retrieval: "hybrid" | "keyword"}`, by `score` descending. `similarity` is `null` in keyword fallback. `502`, `504`.

- `PATCH /memories/{id}`: any of `content (1–2000), key, rationale, confidence (0–1), importance (0–1), task_status, status (active|superseded|archived)` → `Memory`. Sets `user_edited: true`; a content change re-embeds. Type-inappropriate fields → `422`.
- `DELETE /memories/{id}` → `204`. Existing versions are unaffected.

### Capsules

`POST /projects/{id}/capsules` (send `Idempotency-Key`)

```json
{ "capsule_id": null, "name": null, "base_version": null,
  "workflow_intent": "Implement Stripe payment flow" }
```
- `capsule_id: null` targets the capsule called `name` (default `Main`), creating it if needed.
- `base_version` must equal that capsule's `latest_version`, or `null` when it has none. Otherwise `409 version_conflict`.
- `workflow_intent` defaults to the project's. The server composes the version from project state and active memories.
- Response `201 {capsule: Capsule, version: CapsuleVersion}`. `422` if there are no active memories.

`GET /projects/{id}/capsules`: `limit, offset` → list of `Capsule`.

`GET /capsules/{id}`: `version?` (default latest) → `{capsule: Capsule, version: CapsuleVersion}`.

`GET /capsules/{id}/versions`: `limit, offset` → list of `{id, version, workflow_intent, original_token_count, token_count, compression_ratio, created_at}`.

`PATCH /capsules/{id}`

```jsonc
{ "base_version": 2, "name": "Payments", "payload_json": ContextCapsule,
  "workflow_intent": "…", "bump_version": true }
```
- Versions are immutable. Changing `payload_json` or `workflow_intent` **always creates the next version** (`201`). With `bump_version: false` those fields are rejected (`422`); only `name` can change (`200`).
- The server re-projects from `payload_json.memory` and recounts tokens.
- Edits here affect this capsule only. To change what future capsules contain, edit the memory or project.
- `409 version_conflict`.

`GET /capsules/{id}/export?format=json|markdown&version=n` → the `ContextCapsule` as `application/json`, or `text/markdown`; both with `Content-Disposition: attachment; filename="capsule-v2.json|md"`. Markdown omits `memory` provenance.

### Transfer

`POST /capsules/{id}/transfer` (send `Idempotency-Key`)

```json
{ "version": 2, "source_provider": "openai", "target_provider": "gemini",
  "workflow_intent": "Implement Stripe payment flow",
  "memory_ids": null, "top_k": 12, "dry_run": true }
```
`version` optional (latest). `workflow_intent` required, 1–500. `memory_ids` must belong to that version; `null` means retrieve. `dry_run` defaults to `true`.

Scoping: goal, constraints, conventions and **all active decisions** are always included; `top_k` selects among the rest. With explicit `memory_ids`, exactly those are included plus goal, constraints and conventions.

```jsonc
// 200
{ "transfer_id": "uuid", "capsule_id": "uuid", "version": 2,
  "source_provider": "openai", "target_provider": "gemini",
  "handoff_prompt": "…", "original_token_count": 42000, "token_count": 4600,
  "tokens_saved": 37400, "compression_ratio": 9.13,
  "provider_response": null }      // when dry_run=false: {model, text, input_tokens, output_tokens, latency_ms}
```
Counts describe the handoff prompt, so they can differ from the version's. With `dry_run: false`: `429`, `502`, `504`; the failure is still logged in `transfer_logs`.
