export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const FAQ_CONTENT = {
  eyebrow: "FAQ",
  title: "Common questions.",
  description:
    "Direct answers grounded in the repository codebase and architecture specifications.",
  items: [
    {
      id: "what-is-capsule",
      question: "What is Capsule AI?",
      answer:
        "Capsule AI is a portable project-memory system designed to turn long AI conversations into structured, versioned context capsules (project goal, constraints, architecture stack, technical decisions, open tasks, and conventions) so you can continue engineering work across models.",
    },
    {
      id: "why-not-copy-paste",
      question: "Why would I use it instead of copying prompts?",
      answer:
        "Raw chat threads accumulate greetings, superseded code snippets, and reversed decisions. Copying everything wastes context window, while manual summaries often omit constraints or rationale. Capsule AI is designed to deduplicate superseded choices, keep provenance excerpts, and scope context to your next workflow_intent.",
    },
    {
      id: "what-goes-in",
      question: "What information goes into a Capsule?",
      answer:
        "A ContextCapsule (schema v1.0) holds project name, goal, constraints, architecture key/value stack entries, active technical decisions with rationales, pending and in-progress tasks, coding conventions, open questions, workflow_intent, and source-linked memory items.",
    },
    {
      id: "switch-models",
      question: "Can I move context between different AI models?",
      answer:
        "By design, yes: the API specification defines source_provider values for OpenAI (ChatGPT), Gemini, Anthropic (Claude), DeepSeek, and Other, with deterministic Markdown and JSON handoff exports plus planned live API transfer targets for OpenAI and Gemini. Live provider adapters are not implemented in code yet.",
    },
    {
      id: "how-organized",
      question: "How is project memory organized?",
      answer:
        "Memories are stored as typed items (decision, task, preference, architecture) linked to their source conversation and message index. Active items project deterministically into each immutable capsule version (v1, v2, ...) so older versions never drift when memories are later updated.",
    },
    {
      id: "store-history",
      question: "Does Capsule AI store conversation history?",
      answer:
        "In the documented backend architecture, ingested messages and extracted memories are stored per user in PostgreSQL + pgvector after best-effort secret redaction, while transcripts are excluded from application logs. On this landing page today, no backend exists and only local sample fixtures are used.",
    },
    {
      id: "is-available",
      question: "Is the product currently available?",
      answer:
        "Not as a live hosted service yet. The repository currently contains this Next.js 16 frontend and interactive landing demonstration alongside complete system, API, and database specifications. The workspace routes, FastAPI backend, and Chrome extension are planned.",
    },
  ] satisfies readonly FaqItem[],
} as const;
