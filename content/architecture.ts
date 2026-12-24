export interface ArchitectureNode {
  readonly id: string;
  readonly layer: string;
  readonly name: string;
  readonly detail: string;
  readonly status: "implemented" | "planned";
}

export interface StackGroup {
  readonly category: "Frontend" | "Backend" | "Database" | "AI / retrieval" | "Infrastructure";
  readonly status: "Implemented" | "Planned";
  readonly items: string;
  readonly source: string;
}

export interface EngineeringDecision {
  readonly id: string;
  readonly title: string;
  readonly problem: string;
  readonly approach: string;
  readonly tradeoff: string;
  readonly detail: string;
  readonly source: string;
}

export type ImplementationStatus =
  | "Implemented"
  | "In progress"
  | "Planned"
  | "Not verified";

export interface StatusItem {
  readonly capability: string;
  readonly status: ImplementationStatus;
  readonly scope: string;
}

export const ENGINEERING_CONTENT = {
  title: "Built around structured, reusable memory.",
  subtitle:
    "A contract-first modular monolith: frontend shell implemented today, backend and storage specified in docs/.",
  architectureNodes: [
    {
      id: "web",
      layer: "Client",
      name: "Next.js 16 Web App",
      detail: "App Router, React 19, TypeScript, Tailwind v4",
      status: "implemented",
    },
    {
      id: "ext",
      layer: "Client (Phase 5)",
      name: "Chrome Extension (MV3)",
      detail: "Side panel + click-only composer inject",
      status: "planned",
    },
    {
      id: "api",
      layer: "API Contract",
      name: "FastAPI (/api/v1)",
      detail: "Bearer auth, idempotency, rate limits",
      status: "planned",
    },
    {
      id: "engine",
      layer: "AI Engine",
      name: "Parser → Extractor → Compressor",
      detail: "Schema validation, excerpt check, retriever",
      status: "planned",
    },
    {
      id: "db",
      layer: "Storage",
      name: "PostgreSQL 17 + pgvector",
      detail: "HNSW vectors, FTS, immutable versions",
      status: "planned",
    },
    {
      id: "providers",
      layer: "Adapters",
      name: "OpenAI & Gemini Providers",
      detail: "Isolated SDK adapters + FakeProvider",
      status: "planned",
    },
  ] satisfies readonly ArchitectureNode[],
  stack: [
    {
      category: "Frontend",
      status: "Implemented",
      items: "Next.js 16.3.4, React 19.2.8, TypeScript 5, Tailwind CSS v4, Motion 15, Base UI",
      source: "package.json",
    },
    {
      category: "Backend",
      status: "Planned",
      items: "Python 3.11+, FastAPI, Pydantic v2, SQLAlchemy 2.0 async (asyncpg), Alembic",
      source: "docs/BACKEND.md",
    },
    {
      category: "Database",
      status: "Planned",
      items: "PostgreSQL 17, pgvector ≥ 0.8 (1536-dim HNSW cosine + English FTS)",
      source: "docs/DATABASE.md",
    },
    {
      category: "AI / retrieval",
      status: "Planned",
      items: "tiktoken (o200k_base), google-genai, openai SDKs, hybrid vector + keyword ranker",
      source: "docs/BACKEND.md §4–5",
    },
    {
      category: "Infrastructure",
      status: "Implemented",
      items: "pnpm 12.29.0 (active); Docker Compose, Vercel, Render/Railway/Fly.io (planned)",
      source: "pnpm-lock.yaml · docs/SYSTEM_ARCHITECTURE.md",
    },
  ] satisfies readonly StackGroup[],
  decisions: [
    {
      id: "provenance",
      title: "1. Verbatim Excerpt Provenance",
      problem:
        "LLMs extracting project memories can paraphrase inaccurately or invent decisions.",
      approach:
        "Require message_index and verbatim excerpt in strict Pydantic output, then verify substring presence.",
      tradeoff:
        "Adds a post-extraction check and one repair retry per chunk for factual traceability.",
      detail:
        "Unmatched excerpts clear source to null and cap confidence at 0.5 so engineers spot unverified items during review before saving a version.",
      source: "BACKEND.md §4.3",
    },
    {
      id: "immutability",
      title: "2. Immutable Capsule Versions",
      problem:
        "Editing memories later can silently change what an earlier capsule version meant during transfer.",
      approach:
        "Snapshot payload_json and Markdown into capsule_versions blocked from UPDATE by a DB trigger.",
      tradeoff:
        "Every edit creates a new version (v2, v3) via base_version locking instead of mutating in place.",
      detail:
        "Hybrid retrieval (0.75 cosine + 0.15 importance + 0.10 keyword) ranks IDs only within that snapshot's memory set.",
      source: "DATABASE.md §4 & §7",
    },
    {
      id: "faithful",
      title: "3. Faithful-Before-Small Compression",
      problem:
        "Aggressive summarization strips hard constraints, while vendor SDK coupling hinders switching models.",
      approach:
        "Trim filler and superseded items across 3 stages while enforcing an invariant keeping all active decisions.",
      tradeoff:
        "Capsules prioritize constraint completeness over hitting an arbitrary fixed token target.",
      detail:
        "Vendor SDKs stay isolated inside providers/ behind a uniform interface, and capsules serialize as plain JSON and deterministic Markdown.",
      source: "SYSTEM_ARCHITECTURE.md",
    },
  ] satisfies readonly EngineeringDecision[],
} as const;

export const BUILT_VS_PLANNED_CONTENT = {
  title: "What's implemented. What's next.",
  subtitle:
    "Clear status based on actual code in the repository versus documented architecture specs.",
  items: [
    {
      capability: "Landing UI, theme system & interactive example demo",
      status: "Implemented",
      scope: "Next.js 16 App Router with local sample data (no live LLM calls)",
    },
    {
      capability: "ContextCapsule v1.0 contract & 4-stage pipeline design",
      status: "In progress",
      scope: "Zod schema & pipeline demo built; /workspace & /transfer routes pending",
    },
    {
      capability: "Two-stage secret redaction & per-user query isolation",
      status: "Planned",
      scope: "Client/server regex redaction, HS256 JWT, and cap_ API tokens (docs/BACKEND.md)",
    },
    {
      capability: "FastAPI extraction engine, PostgreSQL + pgvector & OpenAI/Gemini adapters",
      status: "Planned",
      scope: "Specified in docs/; external LLMs receive redacted text only in live mode",
    },
    {
      capability: "Chrome Extension (Manifest V3 side panel & click inject)",
      status: "Planned",
      scope: "Phase 5 specification in docs/IMPLEMENTATION_PLAN.md",
    },
    {
      capability: "PostgreSQL RLS policies, production retention SLA & public license",
      status: "Not verified",
      scope: "Not yet specified in code or docs; repo currently marked private",
    },
  ] satisfies readonly StatusItem[],
} as const;
