export interface NavLinkItem {
  readonly label: string;
  readonly href: string;
  readonly sectionId: string;
}

export interface DemoConversationMessage {
  readonly id: string;
  readonly index: number;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly status: "kept" | "superseded" | "filler";
  readonly linkedMemoryId?: string;
  readonly tag?: string;
}

export interface DemoMemoryGroup {
  readonly id: "architecture" | "decisions" | "tasks" | "conventions";
  readonly title: string;
  readonly items: readonly {
    readonly id: string;
    readonly text: string;
    readonly detail?: string;
    readonly sourceMessageIndex: number;
  }[];
}

export interface ProblemStatement {
  readonly number: string;
  readonly title: string;
  readonly detail: string;
}

export interface PipelineStep {
  readonly id: "ingest" | "extract" | "organize" | "transfer";
  readonly stepNumber: string;
  readonly title: string;
  readonly summary: string;
  readonly statusLabel: string;
  readonly visualTitle: string;
  readonly visualLines: readonly string[];
  readonly explanation: string;
}

export const SITE_METADATA = {
  name: "Capsule AI",
  seoTitle: "Capsule AI — Portable Context for AI Workflows",
  seoDescription:
    "Turn long AI conversations into structured, versioned project context and carry important decisions, architecture and tasks across AI workflows.",
  footerDescription:
    "Structured, versioned project memory that lets engineers carry architecture, decisions, and tasks across AI workflows.",
  year: 2026,
} as const;

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "How it works", href: "#how-it-works", sectionId: "how-it-works" },
  { label: "Engineering", href: "#engineering", sectionId: "engineering" },
  { label: "FAQ", href: "#faq", sectionId: "faq" },
] as const;

export const NAV_CTA = {
  label: "View demo",
  href: "#demo",
} as const;

export const HERO_CONTENT = {
  headline: "Switch AI models. Keep your project context.",
  supportingText:
    "Capsule AI turns long conversations into structured, versioned project memory — so you can move between AI models without rebuilding context from scratch.",
  primaryCta: {
    label: "Explore the live demo",
    href: "#demo",
  },
  secondaryCta: {
    label: "Explore the architecture",
    href: "#engineering",
  },
  preview: {
    projectName: "E-Commerce Platform",
    version: "v2",
    schemaVersion: "capsule_version: 1.0",
    sampleLabel: "Illustrative example",
    architecture: [
      { key: "database", value: "PostgreSQL + pgvector" },
      { key: "backend", value: "FastAPI modular monolith" },
    ],
    decisions: [
      "Use HS256 JWT (12 h) for web app and scoped API tokens for extension",
      "Verify Stripe webhooks server-side before updating order status",
    ],
    openTasks: [
      { label: "Implement Stripe payment checkout flow", state: "pending" },
      { label: "Add idempotency keys to transfer endpoint", state: "in_progress" },
    ],
    conventions: [
      "Keep API and TypeScript schema fields in snake_case",
      "Never drop active decisions or constraints during compression",
    ],
  },
} as const;

export const DEMO_CONTENT = {
  eyebrow: "Interactive Demonstration",
  title: "From sprawling chat thread to structured capsule.",
  description:
    "Run the local simulation below to see how Capsule AI separates signal from conversation noise while preserving source message provenance.",
  simulationNote:
    "Interactive local simulation using sample project data — no live LLM call is executed.",
  conversationHeader: {
    title: "Conversation history",
    subtitle: "Sample thread · E-Commerce Platform",
    beforeMeta: "8 messages · raw transcript",
    afterMeta: "3 filler/superseded turns condensed · 5 source turns linked",
  },
  capsuleHeader: {
    title: "Generated Capsule",
    subtitle: "ContextCapsule v1.0 · Main (v2)",
    waitingText:
      'Select "Compress context" to extract structured memory groups from the sample conversation.',
  },
  messages: [
    {
      id: "m0",
      index: 0,
      role: "user",
      content:
        "Hey! Starting a new backend for our E-Commerce Platform. Can we brainstorm the stack first?",
      status: "filler",
      tag: "Greeting · omitted",
    },
    {
      id: "m2",
      index: 2,
      role: "user",
      content:
        "Let's start with MongoDB for product flexibility, or wait — actually order consistency matters more. Let's use PostgreSQL 17 with pgvector instead.",
      status: "kept",
      linkedMemoryId: "arch-db",
      tag: "Superseded MongoDB → PostgreSQL",
    },
    {
      id: "m5",
      index: 5,
      role: "assistant",
      content:
        "Agreed. We'll run FastAPI as a modular monolith with SQLAlchemy async + Alembic, keeping database queries scoped strictly by authenticated user_id.",
      status: "kept",
      linkedMemoryId: "arch-api",
      tag: "Architecture · msg #5",
    },
    {
      id: "m7",
      index: 7,
      role: "user",
      content:
        "For auth, let's use stateless HS256 JWTs (12h) for the web app and revocable SHA-256 hashed API tokens for the future Chrome extension.",
      status: "kept",
      linkedMemoryId: "dec-auth",
      tag: "Decision · msg #7",
    },
    {
      id: "m9",
      index: 9,
      role: "assistant",
      content:
        "Sounds good! Here is a quick boilerplate snippet you can ignore if you already scaffolded the folder...",
      status: "superseded",
      tag: "Redundant boilerplate · condensed",
    },
    {
      id: "m11",
      index: 11,
      role: "user",
      content:
        "Constraint: keep all JSON and TypeScript contract fields in snake_case so no layer translates field names, and redact API keys before persistence.",
      status: "kept",
      linkedMemoryId: "conv-snake",
      tag: "Convention & constraint · msg #11",
    },
    {
      id: "m14",
      index: 14,
      role: "user",
      content:
        "Next step: implement the Stripe checkout webhook handler and add Idempotency-Key validation on state-changing POST endpoints.",
      status: "kept",
      linkedMemoryId: "task-stripe",
      tag: "Open tasks · msg #14",
    },
    {
      id: "m15",
      index: 15,
      role: "assistant",
      content:
        "Got it, thanks! Let me know whenever you're ready to write the webhook handler.",
      status: "filler",
      tag: "Closing filler · omitted",
    },
  ] satisfies readonly DemoConversationMessage[],
  memoryGroups: [
    {
      id: "architecture",
      title: "Architecture",
      items: [
        {
          id: "arch-db",
          text: "database: PostgreSQL 17 + pgvector",
          detail: "Replaces initial MongoDB idea",
          sourceMessageIndex: 2,
        },
        {
          id: "arch-api",
          text: "backend: FastAPI modular monolith (SQLAlchemy async)",
          detail: "Strict per-user query isolation",
          sourceMessageIndex: 5,
        },
      ],
    },
    {
      id: "decisions",
      title: "Decisions",
      items: [
        {
          id: "dec-auth",
          text: "Use HS256 JWT (12h) for web + revocable API tokens for extension",
          detail: "Bearer auth only; no cookies",
          sourceMessageIndex: 7,
        },
      ],
    },
    {
      id: "tasks",
      title: "Open tasks",
      items: [
        {
          id: "task-stripe",
          text: "Implement Stripe checkout webhook handler & Idempotency-Key checks",
          detail: "status: pending",
          sourceMessageIndex: 14,
        },
      ],
    },
    {
      id: "conventions",
      title: "Conventions",
      items: [
        {
          id: "conv-snake",
          text: "Use snake_case across API JSON and TypeScript contracts",
          detail: "Redact secrets client & server side",
          sourceMessageIndex: 11,
        },
      ],
    },
  ] satisfies readonly DemoMemoryGroup[],
} as const;

export const PROBLEM_CONTENT = {
  eyebrow: "The Problem",
  title: "Your project lives in conversations. Your context shouldn't.",
  statements: [
    {
      number: "01",
      title: "Important decisions disappear across long conversations.",
      detail:
        "Critical choices about databases, auth boundaries, and trade-offs get buried between stack traces, greetings, and reversed experiments.",
    },
    {
      number: "02",
      title: "Switching AI models often means repeating project context.",
      detail:
        "Moving a task from ChatGPT to Gemini or starting a fresh thread forces you to manually summarize dozens of messages before writing a single line of code.",
    },
    {
      number: "03",
      title: "Rebuilding architecture, constraints and pending tasks wastes time.",
      detail:
        "Without a portable, versioned snapshot of what is still active versus what was superseded, every new model session risks contradicting earlier work.",
    },
  ] satisfies readonly ProblemStatement[],
} as const;

export const HOW_IT_WORKS_CONTENT = {
  eyebrow: "How Capsule AI Works",
  title: "A deterministic pipeline from raw thread to portable handoff.",
  description:
    "Each stage below follows the documented system design in docs/SYSTEM_ARCHITECTURE.md and docs/BACKEND.md (planned backend implementation).",
  steps: [
    {
      id: "ingest",
      stepNumber: "01",
      title: "Ingest",
      summary:
        "Bring conversation history and relevant project context into Capsule AI.",
      statusLabel: "Documented · Planned",
      visualTitle: "POST /api/v1/projects/{id}/conversations/ingest",
      visualLines: [
        'source_format: "paste" | "chatgpt_export" | "messages"',
        "1. Client-side best-effort secret redaction (lib/redact.ts)",
        "2. Server parse + tree walk (for ChatGPT exports) + re-redaction",
        "3. Token counting (o200k_base) + SHA-256 deduplication",
      ],
      explanation:
        "Secrets matching common API key, JWT, PEM, and credential patterns are replaced with [REDACTED:<kind>] before persistence.",
    },
    {
      id: "extract",
      stepNumber: "02",
      title: "Extract",
      summary:
        "Identify structured information such as decisions, architecture, tasks and conventions.",
      statusLabel: "Documented · Planned",
      visualTitle: "Background Job · chunker → extractor",
      visualLines: [
        "Chunk window: up to 8,000 tokens with 2-message overlap",
        "Strict schema: decision | task | preference | architecture",
        "Tool-free prompt treating transcript strictly as untrusted data",
        "Excerpt verification: unverified quotes lose source & cap confidence",
      ],
      explanation:
        "Every extracted item carries its source message index and verbatim excerpt so engineers can audit where a fact came from.",
    },
    {
      id: "organize",
      stepNumber: "03",
      title: "Organize",
      summary:
        "Deduplicate, preserve provenance and organize memories into versioned project context.",
      statusLabel: "Documented · Planned",
      visualTitle: "memory_service → capsule_versions (immutable)",
      visualLines: [
        "Exact SHA-256 dedupe + pgvector cosine similarity check",
        "Later architecture/decision items supersede older ones cleanly",
        "User-edited memories are never auto-overwritten",
        "PostgreSQL trigger forbids UPDATE on saved capsule_versions",
      ],
      explanation:
        "Reviewed memories project into immutable ContextCapsule snapshots (v1, v2, ...) protected by base_version conflict checks.",
    },
    {
      id: "transfer",
      stepNumber: "04",
      title: "Transfer",
      summary:
        "Retrieve relevant information and prepare a compact context capsule for another AI workflow.",
      statusLabel: "Documented · Planned",
      visualTitle: "POST /api/v1/capsules/{id}/transfer",
      visualLines: [
        "Always keeps: goal, constraints, conventions, active decisions",
        "Hybrid rank (cosine + importance + keyword) for workflow_intent",
        "dry_run: true renders Markdown/JSON handoff with zero LLM call",
        "dry_run: false sends directly to OpenAI or Gemini adapter",
      ],
      explanation:
        "Version snapshots remain authoritative during retrieval, ensuring edits made after v2 never leak into a v2 handoff.",
    },
  ] satisfies readonly PipelineStep[],
} as const;

export const FINAL_CTA_CONTENT = {
  headline: "Stop rebuilding context. Keep building.",
  supportingText:
    "Give your AI workflows the continuity your projects deserve.",
  primaryCta: {
    label: "View demo",
    href: "#demo",
  },
} as const;
