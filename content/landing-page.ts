export interface NavLinkItem {
  readonly label: string;
  readonly href: string;
  readonly sectionId: string;
}

export interface PipelineMessage {
  readonly id: string;
  readonly index: number;
  readonly role: "user" | "assistant";
  readonly content: string;
  readonly category: "architecture" | "decision" | "task" | "convention" | "noise";
  readonly categoryLabel: string;
  readonly memoryId?: string;
}

export interface PipelineMemoryGroup {
  readonly id: "architecture" | "decisions" | "tasks" | "conventions";
  readonly title: string;
  readonly items: readonly {
    readonly id: string;
    readonly text: string;
    readonly sourceMessageIndex: number;
  }[];
}

export interface PipelineStage {
  readonly id: "ingest" | "extract" | "organize" | "transfer";
  readonly stepNumber: string;
  readonly label: string;
  readonly caption: string;
}

export interface ProblemStatement {
  readonly number: string;
  readonly text: string;
}

export const SITE_METADATA = {
  name: "Capsule AI",
  seoTitle: "Capsule AI — Portable Context for AI Workflows",
  seoDescription:
    "Turn long AI conversations into structured project memory you can reuse across AI workflows.",
  footerDescription:
    "Structured, versioned project memory that travels cleanly across AI models.",
  year: 2026,
} as const;

export const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "How it works", href: "#how-it-works", sectionId: "how-it-works" },
  { label: "Engineering", href: "#engineering", sectionId: "engineering" },
  { label: "Status", href: "#status", sectionId: "status" },
  { label: "FAQ", href: "#faq", sectionId: "faq" },
] as const;

export const NAV_CTA = {
  label: "View demo",
  href: "#how-it-works",
} as const;

export const HERO_CONTENT = {
  headline: "Switch AI models. Keep your project context.",
  supportingText:
    "Turn long AI conversations into structured project memory you can reuse across AI workflows.",
  primaryCta: {
    label: "Explore demo",
    href: "#how-it-works",
  },
  secondaryCta: {
    label: "Explore architecture",
    href: "#engineering",
  },
  preview: {
    projectName: "E-Commerce Platform",
    version: "v2",
    sampleLabel: "Example",
    architecture: [
      { key: "database", value: "PostgreSQL + pgvector" },
      { key: "backend", value: "FastAPI modular monolith" },
    ],
    decisions: [
      "HS256 JWT (12h) for web + API tokens for extension",
      "Verify Stripe webhooks server-side before order updates",
    ],
    openTasks: [
      { label: "Implement Stripe checkout webhook", state: "pending" },
      { label: "Add Idempotency-Key checks", state: "in_progress" },
    ],
    conventions: [
      "Keep API and TypeScript contracts in snake_case",
      "Never drop active decisions during compression",
    ],
  },
} as const;

export const PROBLEM_CONTENT = {
  title: "Your project lives in conversations. Your context shouldn't.",
  statements: [
    {
      number: "01",
      text: "Decisions get buried.",
    },
    {
      number: "02",
      text: "Tasks get forgotten.",
    },
    {
      number: "03",
      text: "Switching models means repeating yourself.",
    },
  ] satisfies readonly ProblemStatement[],
} as const;

export const HOW_IT_WORKS_CONTENT = {
  title: "From conversation to portable context.",
  subtitle:
    "Step through how an example chat thread becomes a structured, versioned Capsule.",
  exampleNotice: "Example · Local simulation using sample data (no live LLM call)",
  stages: [
    {
      id: "ingest",
      stepNumber: "01",
      label: "Ingest",
      caption: "Load raw messages, strip secrets, and count tokens.",
    },
    {
      id: "extract",
      stepNumber: "02",
      label: "Extract",
      caption: "Identify architecture, decisions, tasks, and conventions.",
    },
    {
      id: "organize",
      stepNumber: "03",
      label: "Organize",
      caption: "Deduplicate superseded turns and link source provenance.",
    },
    {
      id: "transfer",
      stepNumber: "04",
      label: "Transfer",
      caption: "Render a compact, portable JSON or Markdown Capsule.",
    },
  ] satisfies readonly PipelineStage[],
  messages: [
    {
      id: "m0",
      index: 0,
      role: "user",
      content:
        "Hey! Starting our E-Commerce Platform backend. Let's map out the stack first.",
      category: "noise",
      categoryLabel: "Greeting · omitted",
    },
    {
      id: "m2",
      index: 2,
      role: "user",
      content:
        "Skip MongoDB — order consistency matters more. Use PostgreSQL 17 with pgvector.",
      category: "architecture",
      categoryLabel: "Architecture",
      memoryId: "arch-db",
    },
    {
      id: "m5",
      index: 5,
      role: "assistant",
      content:
        "Locked in FastAPI as a modular monolith with SQLAlchemy async and per-user query isolation.",
      category: "architecture",
      categoryLabel: "Architecture",
      memoryId: "arch-api",
    },
    {
      id: "m7",
      index: 7,
      role: "user",
      content:
        "Auth decision: HS256 JWT (12h) for the web app and SHA-256 API tokens for the future extension.",
      category: "decision",
      categoryLabel: "Decision",
      memoryId: "dec-auth",
    },
    {
      id: "m9",
      index: 9,
      role: "assistant",
      content:
        "Here is an earlier boilerplate snippet you can ignore if your folder already exists...",
      category: "noise",
      categoryLabel: "Superseded · omitted",
    },
    {
      id: "m11",
      index: 11,
      role: "user",
      content:
        "Convention: keep JSON and TypeScript fields in snake_case and redact secrets before persistence.",
      category: "convention",
      categoryLabel: "Convention",
      memoryId: "conv-snake",
    },
    {
      id: "m14",
      index: 14,
      role: "user",
      content:
        "Open task: build the Stripe checkout webhook handler and add Idempotency-Key validation.",
      category: "task",
      categoryLabel: "Task",
      memoryId: "task-stripe",
    },
  ] satisfies readonly PipelineMessage[],
  memoryGroups: [
    {
      id: "architecture",
      title: "Architecture",
      items: [
        {
          id: "arch-db",
          text: "database: PostgreSQL 17 + pgvector",
          sourceMessageIndex: 2,
        },
        {
          id: "arch-api",
          text: "backend: FastAPI modular monolith (SQLAlchemy async)",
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
          text: "HS256 JWT (12h) for web + SHA-256 API tokens for extension",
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
          text: "Build Stripe checkout webhook + Idempotency-Key validation",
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
          text: "snake_case across API & TypeScript; redact secrets on ingest",
          sourceMessageIndex: 11,
        },
      ],
    },
  ] satisfies readonly PipelineMemoryGroup[],
  capsuleJsonExample: {
    capsule_version: "1.0",
    version: 2,
    project: {
      name: "E-Commerce Platform",
      goal: "Build a modular commerce API with portable AI context",
      constraints: ["Redact secrets before persistence", "Per-user query isolation"],
    },
    architecture: {
      database: "PostgreSQL 17 + pgvector",
      backend: "FastAPI modular monolith",
    },
    technical_decisions: [
      "HS256 JWT (12h) for web + SHA-256 API tokens for extension",
    ],
    current_tasks: [
      {
        task: "Build Stripe checkout webhook + Idempotency-Key validation",
        status: "pending",
      },
    ],
    conventions: ["snake_case across API & TypeScript"],
    workflow_intent: "Implement Stripe checkout webhook handler",
  },
} as const;

export const FINAL_CTA_CONTENT = {
  headline: "Stop rebuilding context. Keep building.",
  supportingText:
    "Give your AI workflows the continuity your projects deserve.",
  primaryCta: {
    label: "Explore demo",
    href: "#how-it-works",
  },
} as const;
