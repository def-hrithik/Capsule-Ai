export interface ArchitectureNode {
  readonly id: string;
  readonly layer: string;
  readonly name: string;
  readonly detail: string;
  readonly status: "implemented" | "planned";
}

export interface StackEntry {
  readonly layer: string;
  readonly technologies: string;
  readonly status: "Implemented" | "Planned (docs)";
  readonly evidence: string;
}

export interface EngineeringChallenge {
  readonly title: string;
  readonly problem: string;
  readonly approach: string;
  readonly why: string;
  readonly tradeoff: string;
  readonly source: string;
}

export interface PrivacyRow {
  readonly category: "Implemented today" | "Planned protections" | "Unverified / not yet implemented";
  readonly badgeVariant: "default" | "secondary" | "outline";
  readonly items: readonly {
    readonly title: string;
    readonly detail: string;
  }[];
}

export const ENGINEERING_CONTENT = {
  eyebrow: "Engineering & Architecture",
  title: "Designed as a contract-first modular monolith.",
  description:
    "The repository currently ships the Next.js 16 frontend shell and landing experience alongside full API, database, and AI engine specifications.",
  architectureNodes: [
    {
      id: "web",
      layer: "Client",
      name: "Next.js 16 Web App",
      detail: "App Router, React 19, TypeScript strict, Tailwind v4, Base UI",
      status: "implemented",
    },
    {
      id: "ext",
      layer: "Client (Phase 5)",
      name: "Chrome Extension (MV3)",
      detail: "Side panel + service worker + on-click composer inject",
      status: "planned",
    },
    {
      id: "api",
      layer: "Backend API",
      name: "FastAPI Modular Monolith",
      detail: "REST /api/v1, Bearer JWT / API tokens, idempotency, rate limits",
      status: "planned",
    },
    {
      id: "engine",
      layer: "AI Pipeline",
      name: "Parser → Chunker → Extractor → Compressor",
      detail: "Strict Pydantic schema, excerpt check, hybrid retriever, renderer",
      status: "planned",
    },
    {
      id: "db",
      layer: "Persistence",
      name: "PostgreSQL 17 + pgvector",
      detail: "HNSW cosine index, FTS ts_rank_cd, immutable capsule_versions",
      status: "planned",
    },
    {
      id: "providers",
      layer: "Adapters",
      name: "Provider Boundary",
      detail: "Isolated adapters for OpenAI and Gemini SDKs + FakeProvider",
      status: "planned",
    },
  ] satisfies readonly ArchitectureNode[],
  stack: [
    {
      layer: "Frontend (Active Repo)",
      technologies: "Next.js 16.3.4, React 19.2.8, TypeScript 5, Tailwind CSS v4, Motion 15, Zod 4",
      status: "Implemented",
      evidence: "package.json",
    },
    {
      layer: "Backend API (Spec)",
      technologies: "Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy 2.0 async (asyncpg), Alembic",
      status: "Planned (docs)",
      evidence: "docs/BACKEND.md",
    },
    {
      layer: "Storage & Vector Index (Spec)",
      technologies: "PostgreSQL 17, pgvector ≥ 0.8 (1536-dim HNSW), PostgreSQL FTS",
      status: "Planned (docs)",
      evidence: "docs/DATABASE.md",
    },
    {
      layer: "LLM & Token Tooling (Spec)",
      technologies: "tiktoken (o200k_base), google-genai, openai SDKs behind provider adapters",
      status: "Planned (docs)",
      evidence: "docs/BACKEND.md §5",
    },
  ] satisfies readonly StackEntry[],
  challenges: [
    {
      title: "1. Verbatim Provenance & Hallucination Guardrails",
      problem:
        "LLMs extracting project memories from long threads can paraphrase inaccurately or invent decisions that never happened.",
      approach:
        "Require strict Pydantic structured output with message_index and verbatim excerpt, then verify programmatically that the excerpt exists in that message.",
      why:
        "If an excerpt fails verification, the server clears source and caps confidence at 0.5 for human review instead of silently trusting the model.",
      tradeoff:
        "Adds a post-extraction verification pass and up to one schema-repair retry per chunk, trading slight latency for factual traceability.",
      source: "docs/BACKEND.md §4.3",
    },
    {
      title: "2. Immutable Capsule Versions & Hybrid Retrieval",
      problem:
        "Editing project memories over time can silently mutate what an older capsule version meant during a later handoff.",
      approach:
        "Snapshot payload_json and deterministic Markdown into capsule_versions enforced by a PostgreSQL BEFORE UPDATE trigger, while retrieval ranks only within that version's memory IDs.",
      why:
        "Hybrid scoring (0.75 cosine + 0.15 importance + 0.10 keyword) ranks candidates for workflow_intent while reading content strictly from the immutable snapshot.",
      tradeoff:
        "Updating content always creates a new version (v2, v3, …) via base_version locking rather than mutating in place, increasing storage slightly for full auditability.",
      source: "docs/DATABASE.md §4 & §7",
    },
    {
      title: "3. Faithful-Before-Small Compression & Provider Isolation",
      problem:
        "Aggressive summarization loses hard architectural constraints, while vendor SDK coupling makes switching providers brittle.",
      approach:
        "Compress in three stages (message filler removal → semantic supersession → task scoping) with a strict invariant that active decisions and constraints are never dropped.",
      why:
        "Vendor SDKs live solely inside providers/ behind a uniform interface, while capsules serialize as plain JSON and deterministic Markdown.",
      tradeoff:
        "Capsules prioritize decision completeness over hitting an arbitrary token ceiling, so compression ratios vary with decision density.",
      source: "docs/SYSTEM_ARCHITECTURE.md §1 & §4",
    },
  ] satisfies readonly EngineeringChallenge[],
} as const;

export const PRIVACY_CONTENT = {
  eyebrow: "Privacy & Security",
  title: "Clear boundaries on what is built versus planned.",
  description:
    "Because the backend and database are not yet implemented in this repository, only client-side static sample rendering exists in code today.",
  rows: [
    {
      category: "Implemented today",
      badgeVariant: "default",
      items: [
        {
          title: "Static local sample data only",
          detail:
            "This landing page runs entirely on typed local fixtures. No user conversation is uploaded, persisted, or sent to an LLM.",
        },
        {
          title: "Strict text rendering",
          detail:
            "Capsule and transcript views render plain React text without dangerouslySetInnerHTML.",
        },
      ],
    },
    {
      category: "Planned protections",
      badgeVariant: "secondary",
      items: [
        {
          title: "Two-stage secret redaction",
          detail:
            "Best-effort client-side redaction (lib/redact.ts) and server re-redaction replace API keys, JWTs, PEM keys, and URL credentials with [REDACTED:<kind>].",
        },
        {
          title: "Per-user query isolation & token separation",
          detail:
            "HS256 JWTs (web) and SHA-256 hashed cap_ API tokens (extension) scope every repository query by user_id; cross-user IDs return 404.",
        },
        {
          title: "Explicit external LLM transmission",
          detail:
            "Running extraction or live transfer (dry_run: false) sends redacted text to OpenAI or Gemini APIs. Dry-run previews and exports make no LLM call.",
        },
      ],
    },
    {
      category: "Unverified / not yet implemented",
      badgeVariant: "outline",
      items: [
        {
          title: "Database row-level security & retention policy",
          detail:
            "Isolation in docs is enforced at the repository query layer rather than PostgreSQL RLS policies, and production retention/deletion SLAs are not yet deployed.",
        },
        {
          title: "Backend auth & live storage",
          detail:
            "FastAPI routes, Argon2id password hashing, and PostgreSQL + pgvector tables are specified in docs/ but have not been built in code yet.",
        },
      ],
    },
  ] satisfies readonly PrivacyRow[],
} as const;
