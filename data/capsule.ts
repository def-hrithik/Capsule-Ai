import {
  buildContextCapsule,
  capsuleToMarkdown,
} from "@/lib/capsuleMarkdown";
import { calculateCompressionRatio, estimateTokens } from "@/lib/tokens";
import type {
  Capsule,
  CapsuleVersion,
  Memory,
  Project,
} from "@/types/capsule";

export const SEED_MEMORIES: Memory[] = [
  {
    id: "mem-ec-arch-db-old",
    project_id: "proj-ecommerce",
    type: "architecture",
    content: "Consider MongoDB for flexible product catalog",
    key: "database",
    rationale: null,
    confidence: 0.72,
    task_status: null,
    status: "superseded",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 1,
      excerpt: "We could start with MongoDB for product catalog flexibility",
    },
    importance: 0.4,
    user_edited: false,
    created_at: "2026-12-23T09:19:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-arch-db",
    project_id: "proj-ecommerce",
    type: "architecture",
    content: "PostgreSQL 17 + pgvector",
    key: "database",
    rationale: null,
    confidence: 0.96,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 2,
      excerpt: "Skip MongoDB and use PostgreSQL 17 with pgvector for our primary database.",
    },
    importance: 0.9,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-arch-api",
    project_id: "proj-ecommerce",
    type: "architecture",
    content: "FastAPI modular monolith (SQLAlchemy async + Alembic)",
    key: "backend",
    rationale: null,
    confidence: 0.94,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 3,
      excerpt: "build a FastAPI modular monolith with SQLAlchemy async and Alembic migrations.",
    },
    importance: 0.85,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-dec-providers",
    project_id: "proj-ecommerce",
    type: "decision",
    content: "Use a provider abstraction for LLM integrations",
    key: null,
    rationale: "Allows swapping OpenAI and Gemini without changing the extraction pipeline.",
    confidence: 0.95,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 4,
      excerpt: "use a provider abstraction for LLM integrations so we can swap OpenAI and Gemini",
    },
    importance: 0.9,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-dec-auth",
    project_id: "proj-ecommerce",
    type: "decision",
    content: "Use HS256 JWT (12h) for web and revocable API tokens for extension",
    key: null,
    rationale: "Stateless Bearer auth with no cookies avoids CSRF surface.",
    confidence: 0.93,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 5,
      excerpt: "use HS256 JWT (12h) for the web app and revocable SHA-256 API tokens",
    },
    importance: 0.9,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-pref-snake",
    project_id: "proj-ecommerce",
    type: "preference",
    content: "Keep API JSON and TypeScript contract fields in snake_case",
    key: null,
    rationale: null,
    confidence: 0.92,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 6,
      excerpt: "keep all API JSON and TypeScript contract fields in snake_case",
    },
    importance: 0.75,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-task-parser",
    project_id: "proj-ecommerce",
    type: "task",
    content: "Implement conversation export parsing",
    key: null,
    rationale: null,
    confidence: 0.89,
    task_status: "pending",
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 7,
      excerpt: "implement conversation export parsing",
    },
    importance: 0.8,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-ec-task-stripe",
    project_id: "proj-ecommerce",
    type: "task",
    content: "Implement Stripe checkout webhook verification with Idempotency-Key checks",
    key: null,
    rationale: null,
    confidence: 0.88,
    task_status: "in_progress",
    status: "active",
    source: {
      conversation_id: "conv-ecommerce-1",
      message_index: 7,
      excerpt: "Stripe checkout webhook verification with Idempotency-Key checks",
    },
    importance: 0.85,
    user_edited: false,
    created_at: "2026-12-23T09:20:00Z",
    updated_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "mem-docs-arch-fe",
    project_id: "proj-docs-assistant",
    type: "architecture",
    content: "Next.js App Router frontend with MDX section indexing",
    key: "frontend",
    rationale: null,
    confidence: 0.91,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-docs-1",
      message_index: 0,
      excerpt: "use Next.js App Router on the frontend and hybrid search over Markdown headings.",
    },
    importance: 0.8,
    user_edited: false,
    created_at: "2026-12-22T15:32:00Z",
    updated_at: "2026-12-22T15:32:00Z",
  },
  {
    id: "mem-docs-dec-chunk",
    project_id: "proj-docs-assistant",
    type: "decision",
    content: "Chunk MDX pages by H2/H3 sections for anchor citations",
    key: null,
    rationale: "Allows search results to jump straight to section headings.",
    confidence: 0.87,
    task_status: null,
    status: "active",
    source: {
      conversation_id: "conv-docs-1",
      message_index: 1,
      excerpt: "Chunk MDX pages by H2/H3 sections so citations link directly to section anchors.",
    },
    importance: 0.85,
    user_edited: false,
    created_at: "2026-12-22T15:32:00Z",
    updated_at: "2026-12-22T15:32:00Z",
  },
  {
    id: "mem-docs-task-cli",
    project_id: "proj-docs-assistant",
    type: "task",
    content: "Build CLI doc indexer",
    key: null,
    rationale: null,
    confidence: 0.84,
    task_status: "pending",
    status: "active",
    source: {
      conversation_id: "conv-docs-1",
      message_index: 2,
      excerpt: "build the CLI doc indexer",
    },
    importance: 0.8,
    user_edited: false,
    created_at: "2026-12-22T15:32:00Z",
    updated_at: "2026-12-22T15:32:00Z",
  },
];

export const SEED_CAPSULES: Capsule[] = [
  {
    id: "cap-ecommerce-main",
    project_id: "proj-ecommerce",
    name: "Main",
    latest_version: 2,
    created_at: "2026-12-23T09:22:00Z",
    updated_at: "2026-12-24T11:15:00Z",
  },
  {
    id: "cap-docs-main",
    project_id: "proj-docs-assistant",
    name: "Main",
    latest_version: 1,
    created_at: "2026-12-22T15:35:00Z",
    updated_at: "2026-12-22T15:35:00Z",
  },
];

export function createSeedVersions(projects: readonly Project[]): CapsuleVersion[] {
  const ecomProject = projects.find((p) => p.id === "proj-ecommerce");
  const docsProject = projects.find((p) => p.id === "proj-docs-assistant");

  const versions: CapsuleVersion[] = [];

  if (ecomProject) {
    const ecomMems = SEED_MEMORIES.filter(
      (m) => m.project_id === "proj-ecommerce"
    );
    const v1Payload = buildContextCapsule(
      { ...ecomProject, workflow_intent: "Scaffold database migrations" },
      ecomMems.filter((m) => m.id !== "mem-ec-task-stripe"),
      "Scaffold database migrations"
    );
    const v1Tokens = estimateTokens(capsuleToMarkdown(v1Payload));
    versions.push({
      id: "ver-ec-1",
      capsule_id: "cap-ecommerce-main",
      project_id: "proj-ecommerce",
      version: 1,
      workflow_intent: "Scaffold database migrations",
      original_token_count: 1420,
      token_count: v1Tokens,
      compression_ratio: calculateCompressionRatio(1420, v1Tokens),
      payload_json: v1Payload,
      created_at: "2026-12-23T09:25:00Z",
    });

    const v2Payload = buildContextCapsule(ecomProject, ecomMems);
    const v2Tokens = estimateTokens(capsuleToMarkdown(v2Payload));
    versions.push({
      id: "ver-ec-2",
      capsule_id: "cap-ecommerce-main",
      project_id: "proj-ecommerce",
      version: 2,
      workflow_intent: ecomProject.workflow_intent,
      original_token_count: 1420,
      token_count: v2Tokens,
      compression_ratio: calculateCompressionRatio(1420, v2Tokens),
      payload_json: v2Payload,
      created_at: "2026-12-24T11:15:00Z",
    });
  }

  if (docsProject) {
    const docsMems = SEED_MEMORIES.filter(
      (m) => m.project_id === "proj-docs-assistant"
    );
    const v1Payload = buildContextCapsule(docsProject, docsMems);
    const v1Tokens = estimateTokens(capsuleToMarkdown(v1Payload));
    versions.push({
      id: "ver-docs-1",
      capsule_id: "cap-docs-main",
      project_id: "proj-docs-assistant",
      version: 1,
      workflow_intent: docsProject.workflow_intent,
      original_token_count: 680,
      token_count: v1Tokens,
      compression_ratio: calculateCompressionRatio(680, v1Tokens),
      payload_json: v1Payload,
      created_at: "2026-12-22T15:35:00Z",
    });
  }

  return versions;
}
