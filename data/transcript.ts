import { estimateTokens } from "@/lib/tokens";
import type { ConversationDetail } from "@/types/capsule";

const RAW_MESSAGES = [
  {
    message_index: 0,
    role: "user" as const,
    content:
      "We are starting the E-Commerce Platform backend. Let's outline the core stack and constraints first.",
    timestamp: "2026-12-23T09:10:00Z",
  },
  {
    message_index: 1,
    role: "assistant" as const,
    content:
      "We could start with MongoDB for product catalog flexibility, or PostgreSQL if transactional order consistency is the priority.",
    timestamp: "2026-12-23T09:11:00Z",
  },
  {
    message_index: 2,
    role: "user" as const,
    content:
      "Order consistency matters more. Skip MongoDB and use PostgreSQL 17 with pgvector for our primary database.",
    timestamp: "2026-12-23T09:12:00Z",
  },
  {
    message_index: 3,
    role: "assistant" as const,
    content:
      "Locked in PostgreSQL 17 + pgvector. For the API layer, let's build a FastAPI modular monolith with SQLAlchemy async and Alembic migrations.",
    timestamp: "2026-12-23T09:13:00Z",
  },
  {
    message_index: 4,
    role: "user" as const,
    content:
      "Also use a provider abstraction for LLM integrations so we can swap OpenAI and Gemini without touching the extraction pipeline.",
    timestamp: "2026-12-23T09:14:00Z",
  },
  {
    message_index: 5,
    role: "user" as const,
    content:
      "For auth, use HS256 JWT (12h) for the web app and revocable SHA-256 API tokens for the future extension. No cookies.",
    timestamp: "2026-12-23T09:15:00Z",
  },
  {
    message_index: 6,
    role: "user" as const,
    content:
      "Convention: keep all API JSON and TypeScript contract fields in snake_case so no layer translates field names.",
    timestamp: "2026-12-23T09:16:00Z",
  },
  {
    message_index: 7,
    role: "user" as const,
    content:
      "Next task: implement conversation export parsing and Stripe checkout webhook verification with Idempotency-Key checks.",
    timestamp: "2026-12-23T09:17:00Z",
  },
];

export const SEED_CONVERSATIONS: ConversationDetail[] = [
  {
    id: "conv-ecommerce-1",
    project_id: "proj-ecommerce",
    title: "Architecture & Payments Planning",
    source_provider: "openai",
    source_format: "paste",
    message_count: RAW_MESSAGES.length,
    token_count: RAW_MESSAGES.reduce(
      (sum, msg) => sum + estimateTokens(msg.content),
      0
    ),
    redaction_count: 1,
    created_at: "2026-12-23T09:18:00Z",
    messages: RAW_MESSAGES.map((msg) => ({
      ...msg,
      token_count: estimateTokens(msg.content),
    })),
  },
  {
    id: "conv-docs-1",
    project_id: "proj-docs-assistant",
    title: "Search Index & Ingestion Design",
    source_provider: "gemini",
    source_format: "messages",
    message_count: 3,
    token_count: 112,
    redaction_count: 0,
    created_at: "2026-12-22T15:30:00Z",
    messages: [
      {
        message_index: 0,
        role: "user",
        content:
          "For Developer Docs Assistant, let's use Next.js App Router on the frontend and hybrid search over Markdown headings.",
        timestamp: "2026-12-22T15:25:00Z",
        token_count: 38,
      },
      {
        message_index: 1,
        role: "assistant",
        content:
          "Agreed. Chunk MDX pages by H2/H3 sections so citations link directly to section anchors.",
        timestamp: "2026-12-22T15:27:00Z",
        token_count: 34,
      },
      {
        message_index: 2,
        role: "user",
        content:
          "Task: build the CLI doc indexer and enforce strict TypeScript across all UI modules.",
        timestamp: "2026-12-22T15:29:00Z",
        token_count: 40,
      },
    ],
  },
];

export const SAMPLE_PASTE_TRANSCRIPT = `You: Let's plan the billing service for our workspace app.
ChatGPT: We can use Stripe Checkout for subscriptions and store webhook events idempotently.
You: Good. Let's use PostgreSQL for billing state and Redis is not needed yet—keep it simple in one FastAPI process.
Assistant: Noted: FastAPI modular monolith + PostgreSQL, skipping Redis for now.
You: Convention: validate every API payload with Zod on the client and Pydantic v2 on the server.
You: Task: implement webhook signature verification and add a retry-safe billing sync job.`;
