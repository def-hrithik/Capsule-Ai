export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export const FAQ_CONTENT = {
  title: "Common questions.",
  subtitle: "Short answers based on verified code and documented architecture.",
  items: [
    {
      id: "what-is-capsule",
      question: "What is Capsule AI?",
      answer:
        "Capsule AI turns long AI conversations into structured, versioned project memory (architecture, decisions, tasks, and conventions) so you can carry context across models.",
    },
    {
      id: "why-not-copy",
      question: "Why not just copy and paste old prompts?",
      answer:
        "Long threads bury active decisions under filler and reversed code. Capsule AI deduplicates superseded items, preserves source message provenance, and scopes output to your next workflow_intent.",
    },
    {
      id: "models-supported",
      question: "Which AI models does the architecture support?",
      answer:
        "The API spec models inputs from OpenAI (ChatGPT), Gemini, Anthropic (Claude), DeepSeek, and Other, with deterministic JSON/Markdown exports plus planned live transfer adapters for OpenAI and Gemini.",
    },
    {
      id: "privacy-data",
      question: "How are secrets and conversation data handled?",
      answer:
        "In the planned backend, API keys and credentials are redacted client- and server-side before storage in PostgreSQL + pgvector, and transcripts are never logged. Today's landing page uses local sample data only.",
    },
    {
      id: "is-available",
      question: "Is the product available to use right now?",
      answer:
        "Not as a live hosted service yet. The repository currently includes this Next.js 16 frontend and interactive pipeline demo alongside full API, database, and backend specifications.",
    },
  ] satisfies readonly FaqItem[],
} as const;
