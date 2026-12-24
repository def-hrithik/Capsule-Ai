# Capsule: System Architecture

Companions: `API_SPECIFICATION.md` (contract), `BACKEND.md` (services), `DATABASE.md` (schema).

## 1. Principles

1. **Modular monolith first:** one API process, one database, clear module boundaries.
2. **API contract first:** clients depend on `/api/v1`, never on internals.
3. **Strict project isolation:** every query is scoped through the authenticated user.
4. **Provider independence:** vendor SDKs live only in `providers/`; a capsule is plain JSON and Markdown.
5. **Extension ready:** bearer tokens, no cookies, no web-only endpoints.
6. **Faithful before small:** active decisions and constraints are never dropped to improve a ratio.

## 2. High-level view

```mermaid
flowchart LR
    subgraph Clients
      WEB["Next.js web app"]
      subgraph EXT["Chrome extension, MV3 (future)"]
        CS["Content script"] <--> SW["Service worker"]
        PANEL["Side panel"] <--> SW
      end
    end
    subgraph API["FastAPI (one instance)"]
      REST["REST /api/v1<br/>auth, CORS, limits, idempotency"]
      SVC["Services"]
      JOBS["BackgroundTasks<br/>extraction jobs"]
      subgraph ENGINE["AI engine"]
        P["parser"] --> C["chunker"] --> X["extractor"] --> M["memory_service"]
        R["retriever"] --> K["compressor + render"]
      end
      PROV["Provider adapters"]
    end
    DB[("PostgreSQL<br/>+ pgvector")]
    GEM["Gemini API"]
    OAI["OpenAI API"]

    WEB -->|"HTTPS + JWT"| REST
    SW -->|"HTTPS + API token"| REST
    REST --> SVC
    SVC --> JOBS --> ENGINE
    SVC --> ENGINE
    SVC --> DB
    ENGINE --> DB
    ENGINE --> PROV
    SVC --> PROV
    PROV --> GEM
    PROV --> OAI
```

## 3. Sequences

### 3.1 Ingest → extract → compress → capsule v1

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant C as Client
    participant A as FastAPI
    participant J as Extraction job
    participant L as LLM provider
    participant D as PostgreSQL

    U->>C: Paste transcript
    C->>C: Redact secrets
    C->>A: POST /projects/{id}/conversations/ingest
    A->>A: parser, redact again, count tokens, hash
    A->>D: Insert conversation and messages
    A-->>C: 201 Conversation
    C->>A: POST /conversations/{id}/extract
    A->>D: Insert job (queued), commit
    A-->>C: 202 Job
    A-)J: Schedule
    loop Each chunk, at most 3 at once
        J->>L: generate(schema=ExtractionOutput)
        L-->>J: Structured items
        J->>D: Update progress
    end
    J->>L: embed(new items)
    J->>D: One transaction: memories, project state, result
    loop Until succeeded or failed
        C->>A: GET /jobs/{id}
        A-->>C: Job status and progress
    end
    U->>C: Review and edit
    C->>A: PATCH /memories/{id}
    C->>A: POST /projects/{id}/capsules (Idempotency-Key)
    A->>D: Lock capsule, read project and memories
    A->>A: compressor, render, count tokens
    A->>D: Insert capsule_versions v1
    A-->>C: 201 Capsule + CapsuleVersion
```

### 3.2 Task-scoped retrieval → transfer (OpenAI conversation → Gemini)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant C as Client
    participant A as FastAPI
    participant R as retriever
    participant E as Embedding provider
    participant D as PostgreSQL
    participant G as Gemini

    U->>C: Choose target and workflow intent
    C->>A: POST /capsules/{id}/transfer (dry_run=true)
    A->>D: Load version, verify ownership
    A->>R: retrieve(project, workflow_intent, top_k)
    R->>E: embed(intent, kind=query)
    E-->>R: Vector
    R->>D: Cosine search over this version's memory IDs
    D-->>R: Candidates
    R-->>A: Ranked IDs
    Note over A: Content comes from the version snapshot
    A->>A: Add goal, constraints, conventions, all decisions, render handoff
    A->>D: Insert transfer_log
    A-->>C: handoff_prompt, token_count, tokens_saved
    U->>C: Send to Gemini
    C->>A: POST /capsules/{id}/transfer (dry_run=false, new Idempotency-Key)
    A->>G: generate(handoff_prompt)
    alt Success
        G-->>A: Reply and usage
        A->>D: Insert transfer_log (succeeded)
        A-->>C: provider_response
    else Timeout, rate limit or error
        A->>D: Insert transfer_log (failed)
        A-->>C: 504, 429 or 502 envelope
    end
```

The version snapshot is authoritative for content: retrieval only ranks, so a memory edited after v2 does not leak into a v2 handoff.

## 4. Token economics

An **illustrative** example, not a measurement:

```mermaid
flowchart LR
    T["Transcript<br/>42,000 tokens"] -->|"Message level<br/>filler, repeats, dead code"| A["26,000"]
    A -->|"Semantic level<br/>extract, dedupe, supersede"| B["7,800"]
    B -->|"Task level<br/>rank by workflow_intent"| K["Capsule Markdown<br/>5,100 tokens"]
```

| Section of the 5,100 | Tokens | Kept |
| :--- | ---: | :--- |
| Goal and constraints | 300 | All |
| Stack (`architecture`) | 350 | All active |
| Technical decisions with reasons | 2,200 | All active; unrelated reasons shortened |
| Open tasks | 900 | Pending and in progress |
| Conventions | 600 | All active |
| Open questions | 500 | All |
| Next step (`workflow_intent`) | 250 | Always |
| **Total** | **5,100** | |

`compression_ratio = original_token_count / token_count = 42000 / 5100 = 8.24` (shown as 8.2x; 36,900 tokens or 87.9% saved).

Fidelity is protected by: provenance excerpts, superseding instead of deleting, human review before versioning, and the rule that active decisions and constraints are never cut. Verify it on 3–5 real conversations: list the decisions by hand first, then count how many survive and how many were invented. Real ratios depend on the conversation; report what you measure.

## 5. Chrome extension boundary (Manifest V3, future)

| Part | Does | Does not |
| :--- | :--- | :--- |
| Content script | On a user click, reads the visible thread; fills the target composer | Call the API, hold tokens, auto-send, run in the background |
| Side panel | Project and version picker, preview, capture and inject buttons | Touch the page directly |
| Service worker | All API calls; stores the API token; relays messages | Keep state in memory (it can stop at any time) |

| Extension action | Existing endpoint |
| :--- | :--- |
| Connect (paste an API token created in the web app) | `GET /auth/me` |
| Choose project | `GET /projects` |
| Capture thread | `POST /projects/{id}/conversations/ingest` with `source_format: "messages"` |
| Build capsule | `POST /conversations/{id}/extract`, `GET /jobs/{id}`, `POST /projects/{id}/capsules` |
| Inject | `POST /capsules/{id}/transfer` with `dry_run: true`, then insert `handoff_prompt` |

Permissions: `sidePanel`, `activeTab`, `scripting`, `storage`, plus `host_permissions` for the API origin only. Restrict token storage with `chrome.storage.local.setAccessLevel({accessLevel: "TRUSTED_CONTEXTS"})`. A target such as Claude can receive an injected prompt even though live API transfer supports only `openai` and `gemini`: use the closest `target_provider` for formatting. Page selectors live in one map with HTML fixtures, with manual paste as the fallback. The only backend change is `CHROME_EXTENSION_ID`.

## 6. Deployment (prototype → beta)

```mermaid
flowchart LR
    B["Browser"] --> V["Vercel<br/>Next.js"]
    B -->|"HTTPS /api/v1"| F["Render, Railway or Fly.io<br/>FastAPI, 1 instance, 1 worker"]
    F --> P[("Neon or Supabase<br/>PostgreSQL + pgvector")]
    F --> L["Gemini / OpenAI"]
```

1. Database: create it in the same region as the API; enable `vector`.
2. API: Docker or `uv`; release step `alembic upgrade head`; start `uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1`; health check `/api/v1/health`; secrets in the host's settings.
3. Web: set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_API_MODE=live`; add the exact Vercel origin to `CORS_ORIGINS`.
4. **Beta gate:** `ALLOW_REGISTRATION=false` after creating your testers' accounts, provider spending limits set, a restore tested.

Free tiers may sleep or restart an instance, which interrupts in-process jobs (they are marked `failed` and can be re-run). Use an always-on instance for demos. Check current plan limits and prices before choosing.

## 7. Failure modes

| Failure | Detection | Behavior | Prevention |
| :--- | :--- | :--- | :--- |
| LLM timeout | 60/90 s limit | 3 attempts, then job `failed` or `504` | Smaller chunks, concurrency cap |
| Malformed extraction | Pydantic validation | One repair, then `extraction_failed`; nothing saved | Strict schema, fake-provider tests |
| Invented fact | Excerpt not found | Source removed, confidence capped, shown for review | Verbatim-excerpt prompt |
| Provider rate limit | 429 | Backoff with `Retry-After` | Per-user limits, spending cap |
| Embedding failure | Exception | Save without vector; keyword retrieval | Backfill on next job |
| Vector dimension mismatch | Startup typmod check, insert error | Refuse to start with a clear message | Fixed `EMBEDDING_DIM`, migration plus re-embed |
| Embedding model retired or changed | Vendor 404; `embedding_model` differs | Keyword fallback until re-embedded | Model ID stored per row |
| Restart during a job | Stale `heartbeat_at` | Mark `failed`; user re-runs | One instance, atomic final write |
| Concurrent version save | Row lock, unique constraint | `409 version_conflict` | `base_version` |
| Database unavailable | `/health` | `500` envelope; no partial writes | `pool_pre_ping`, backups |
| Prompt injection in a transcript | Review | Content stays data; extractor has no tools | Delimiters, human review before transfer |
| Target site DOM changes (extension) | Zero selector matches | Say so; offer paste and copy | Selector map with fixtures, no auto-send |
