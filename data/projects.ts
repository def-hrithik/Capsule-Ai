import type { ActivityEntry, Project } from "@/types/capsule";

export const SEED_PROJECTS: Project[] = [
  {
    id: "proj-ecommerce",
    name: "E-Commerce Platform",
    description: "Modular commerce backend and checkout API",
    goal: "Build a reliable commerce API with portable AI development context",
    constraints: [
      "Redact secrets client-side and server-side before persistence",
      "Scope every database query by authenticated user_id",
    ],
    open_questions: [
      "Should failed Stripe webhook retries trigger an async alert?",
    ],
    workflow_intent:
      "Implement Stripe checkout webhook verification with Idempotency-Key checks",
    created_at: "2026-12-23T09:00:00Z",
    updated_at: "2026-12-24T11:15:00Z",
  },
  {
    id: "proj-docs-assistant",
    name: "Developer Docs Assistant",
    description: "Section-indexed technical documentation search tool",
    goal: "Index MDX guides by heading for accurate section-level citations",
    constraints: ["Strict TypeScript across UI and indexer modules"],
    open_questions: [],
    workflow_intent: "Build CLI doc indexer for Markdown and MDX directories",
    created_at: "2026-12-22T15:00:00Z",
    updated_at: "2026-12-22T15:35:00Z",
  },
];

export const SEED_ACTIVITIES: ActivityEntry[] = [
  {
    id: "act-1",
    project_id: "proj-ecommerce",
    type: "capsule_saved",
    description: "Saved Capsule Main v2 after reviewing Stripe task scope.",
    created_at: "2026-12-24T11:15:00Z",
  },
  {
    id: "act-2",
    project_id: "proj-ecommerce",
    type: "extraction_completed",
    description:
      "Extracted 8 memory items from Architecture & Payments Planning.",
    created_at: "2026-12-23T09:20:00Z",
  },
  {
    id: "act-3",
    project_id: "proj-ecommerce",
    type: "conversation_imported",
    description:
      "Imported Architecture & Payments Planning (8 messages, 1 redaction).",
    created_at: "2026-12-23T09:18:00Z",
  },
  {
    id: "act-4",
    project_id: "proj-docs-assistant",
    type: "capsule_saved",
    description: "Saved Capsule Main v1.",
    created_at: "2026-12-22T15:35:00Z",
  },
];
