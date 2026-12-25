import {
  createSeedVersions,
  SEED_CAPSULES,
  SEED_MEMORIES,
} from "@/data/capsule";
import { SEED_ACTIVITIES, SEED_PROJECTS } from "@/data/projects";
import { SEED_CONVERSATIONS } from "@/data/transcript";
import {
  buildContextCapsule,
  buildHandoffPrompt,
  capsuleToMarkdown,
} from "@/lib/capsuleMarkdown";
import { parseAndRedactTranscript } from "@/lib/parser";
import { redactText } from "@/lib/redact";
import { calculateCompressionRatio, estimateTokens } from "@/lib/tokens";
import { ApiError } from "@/services/apiError";
import type { CapsuleApi, MemoryQuery } from "@/services/capsuleApi";
import {
  CapsuleWithVersionSchema,
  ContextCapsuleSchema,
  IngestResponseSchema,
  JobSchema,
  MemorySchema,
  ProjectSchema,
  ProjectWithCountsSchema,
  TransferResponseSchema,
  type ActivityEntry,
  type Capsule,
  type CapsuleVersion,
  type CapsuleWithVersion,
  type ChatMessage,
  type Conversation,
  type ConversationDetail,
  type CreateCapsuleRequest,
  type CreateProjectRequest,
  type IngestRequest,
  type IngestResponse,
  type Job,
  type LoginRequest,
  type LoginResponse,
  type Memory,
  type MemoryPatch,
  type MemoryType,
  type Page,
  type Project,
  type ProjectWithCounts,
  type TaskStatus,
  type TransferRequest,
  type TransferResponse,
  type UpdateProjectRequest,
  type VersionSummary,
} from "@/types/capsule";

interface MockStore {
  projects: Project[];
  conversations: ConversationDetail[];
  conversationHashes: Record<string, string>;
  memories: Memory[];
  capsules: Capsule[];
  versions: CapsuleVersion[];
  jobs: Job[];
  activities: ActivityEntry[];
  idempotency: Record<string, unknown>;
}

const STORAGE_KEY = "capsule_mock_store_v1";

export type SimulatedFailureTarget = "extract" | "save" | "transfer" | null;

let memoryStore: MockStore | null = null;
let simulatedFailure: SimulatedFailureTarget = null;
let simulatedDelayRange: [number, number] = [400, 620];

function createDefaultStore(empty = false): MockStore {
  if (empty) {
    return {
      projects: [],
      conversations: [],
      conversationHashes: {},
      memories: [],
      capsules: [],
      versions: [],
      jobs: [],
      activities: [],
      idempotency: {},
    };
  }

  const projects = structuredClone(SEED_PROJECTS);
  const conversations = structuredClone(SEED_CONVERSATIONS);
  const conversationHashes: Record<string, string> = {};
  for (const conv of conversations) {
    conversationHashes[`${conv.project_id}:${hashMessages(conv.messages)}`] =
      conv.id;
  }

  return {
    projects,
    conversations,
    conversationHashes,
    memories: structuredClone(SEED_MEMORIES),
    capsules: structuredClone(SEED_CAPSULES),
    versions: createSeedVersions(projects),
    jobs: [],
    activities: structuredClone(SEED_ACTIVITIES),
    idempotency: {},
  };
}

function loadStore(): MockStore {
  if (memoryStore) {
    return memoryStore;
  }
  if (typeof window !== "undefined") {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MockStore;
        if (parsed && Array.isArray(parsed.projects)) {
          memoryStore = parsed;
          return memoryStore;
        }
      }
    } catch {
      // Ignore storage errors and fall back to seeded store
    }
  }
  memoryStore = createDefaultStore(false);
  persistStore(memoryStore);
  return memoryStore;
}

function persistStore(store: MockStore): void {
  memoryStore = store;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }
  }
}

export function resetMockStore(options?: { empty?: boolean }): void {
  const next = createDefaultStore(Boolean(options?.empty));
  persistStore(next);
}

export function setMockDelayRange(minMs: number, maxMs: number): void {
  simulatedDelayRange = [minMs, maxMs];
}

export function setSimulatedFailure(target: SimulatedFailureTarget): void {
  simulatedFailure = target;
}

async function waitLatency(): Promise<void> {
  const [min, max] = simulatedDelayRange;
  if (max <= 0) {
    return;
  }
  const ms = Math.floor(min + Math.random() * Math.max(0, max - min));
  await new Promise((resolve) => setTimeout(resolve, ms));
}

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function hashMessages(
  messages: ReadonlyArray<{ role: string; content: string }>
): string {
  const normalized = messages
    .map((m) => `${m.role}:${m.content.trim().replace(/\s+/g, " ")}`)
    .join("\n");
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}

function toConversationSummary(conv: ConversationDetail): Conversation {
  return {
    id: conv.id,
    project_id: conv.project_id,
    title: conv.title,
    source_provider: conv.source_provider,
    source_format: conv.source_format,
    message_count: conv.message_count,
    token_count: conv.token_count,
    redaction_count: conv.redaction_count,
    created_at: conv.created_at,
  };
}

function addActivity(
  store: MockStore,
  projectId: string,
  type: ActivityEntry["type"],
  description: string
): void {
  store.activities.unshift({
    id: makeId("act"),
    project_id: projectId,
    type,
    description,
    created_at: nowIso(),
  });
}

function buildProjectWithCounts(
  store: MockStore,
  project: Project
): ProjectWithCounts {
  const counts = {
    conversations: store.conversations.filter(
      (c) => c.project_id === project.id
    ).length,
    memories: store.memories.filter(
      (m) => m.project_id === project.id && m.status === "active"
    ).length,
    capsules: store.capsules.filter((c) => c.project_id === project.id).length,
  };
  return ProjectWithCountsSchema.parse({ ...project, counts });
}

function inferMemoriesFromConversation(
  conv: ConversationDetail
): Omit<Memory, "id" | "created_at" | "updated_at">[] {
  const extracted: Omit<Memory, "id" | "created_at" | "updated_at">[] = [];
  const seen = new Set<string>();

  const pushUnique = (
    type: MemoryType,
    content: string,
    msgIndex: number,
    excerpt: string,
    extra?: { key?: string | null; rationale?: string | null; task_status?: TaskStatus | null }
  ) => {
    const clean = content.trim();
    const dedupeKey = `${type}:${clean.toLowerCase()}`;
    if (!clean || seen.has(dedupeKey)) {
      return;
    }
    seen.add(dedupeKey);
    extracted.push({
      project_id: conv.project_id,
      type,
      content: clean.slice(0, 200),
      key: extra?.key ?? null,
      rationale: extra?.rationale ?? null,
      confidence: 0.86,
      task_status: extra?.task_status ?? null,
      status: "active",
      source: {
        conversation_id: conv.id,
        message_index: msgIndex,
        excerpt: excerpt.slice(0, 220),
      },
      importance: type === "decision" ? 0.9 : type === "architecture" ? 0.85 : 0.75,
      user_edited: false,
    });
  };

  for (const msg of conv.messages) {
    const sentences = msg.content
      .split(/(?<=[.!?])\s+|\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 12);

    for (const sentence of sentences) {
      const lower = sentence.toLowerCase();
      const lowerNoRedactionTag = lower.replace(/\[redacted:[^\]]+\]/g, "");
      if (
        lower.startsWith("task:") ||
        lower.includes("task:") ||
        lower.includes("todo") ||
        lower.includes("implement ") ||
        lower.includes("build ") ||
        lower.includes("next step")
      ) {
        pushUnique("task", sentence, msg.message_index, sentence, {
          task_status: "pending",
        });
      } else if (
        lower.startsWith("convention:") ||
        lower.includes("convention") ||
        lower.includes("constraint") ||
        lower.includes("snake_case") ||
        lower.includes("strict") ||
        lower.includes("validate") ||
        lowerNoRedactionTag.includes("redact")
      ) {
        pushUnique("preference", sentence, msg.message_index, sentence);
      } else if (
        lower.includes("postgresql") ||
        lower.includes("postgres") ||
        lower.includes("fastapi") ||
        lower.includes("next.js") ||
        lower.includes("redis") ||
        lower.includes("database") ||
        lower.includes("stack")
      ) {
        const key =
          lower.includes("postgres") || lower.includes("database")
            ? "database"
            : lower.includes("fastapi")
              ? "backend"
              : lower.includes("next.js")
                ? "frontend"
                : "stack";
        pushUnique("architecture", sentence, msg.message_index, sentence, {
          key,
        });
      } else if (
        lower.startsWith("decision:") ||
        lower.includes("decision") ||
        lower.includes("use ") ||
        lower.includes("jwt") ||
        lower.includes("auth") ||
        lower.includes("skip ")
      ) {
        pushUnique("decision", sentence, msg.message_index, sentence, {
          rationale: "Extracted from conversation decision statement (mock mode).",
        });
      }
    }
  }

  if (extracted.length === 0 && conv.messages[0]) {
    const first = conv.messages[0];
    pushUnique(
      "decision",
      `Review context from "${conv.title}"`,
      first.message_index,
      first.content,
      { rationale: "Fallback summary generated by mock extractor." }
    );
  }

  return extracted;
}

export const mockCapsuleApi: CapsuleApi = {
  async login(input: LoginRequest): Promise<LoginResponse> {
    await waitLatency();
    if (!input.email || input.password.length < 10) {
      throw new ApiError({
        code: "unauthorized",
        message: "Invalid credentials.",
        status: 401,
      });
    }
    return {
      access_token: "mock-jwt-session-token",
      token_type: "bearer",
      expires_in: 43200,
    };
  },

  async listProjects(): Promise<Page<ProjectWithCounts>> {
    await waitLatency();
    const store = loadStore();
    const sorted = [...store.projects].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
    const items = sorted.map((p) => buildProjectWithCounts(store, p));
    return { items, total: items.length, limit: 50, offset: 0 };
  },

  async getProject(projectId: string): Promise<ProjectWithCounts> {
    await waitLatency();
    const store = loadStore();
    const project = store.projects.find((p) => p.id === projectId);
    if (!project) {
      throw new ApiError({
        code: "not_found",
        message: "Project not found.",
        status: 404,
      });
    }
    return buildProjectWithCounts(store, project);
  },

  async createProject(input: CreateProjectRequest): Promise<Project> {
    await waitLatency();
    const store = loadStore();
    const normalizedName = input.name.trim().toLowerCase();
    const duplicate = store.projects.some(
      (p) => p.name.trim().toLowerCase() === normalizedName
    );
    if (duplicate) {
      throw new ApiError({
        code: "conflict",
        message: `A project named "${input.name.trim()}" already exists.`,
        status: 409,
        details: [{ field: "name", issue: "duplicate" }],
      });
    }

    const timestamp = nowIso();
    const created = ProjectSchema.parse({
      id: makeId("proj"),
      name: input.name.trim(),
      description: input.description?.trim() || null,
      goal: input.goal?.trim() ?? "",
      constraints: input.constraints?.filter((c) => c.trim().length > 0) ?? [],
      open_questions: [],
      workflow_intent: "",
      created_at: timestamp,
      updated_at: timestamp,
    });

    store.projects.unshift(created);
    persistStore(store);
    return created;
  },

  async updateProject(
    projectId: string,
    patch: UpdateProjectRequest
  ): Promise<Project> {
    await waitLatency();
    const store = loadStore();
    const index = store.projects.findIndex((p) => p.id === projectId);
    const existing = store.projects[index];
    if (index === -1 || !existing) {
      throw new ApiError({
        code: "not_found",
        message: "Project not found.",
        status: 404,
      });
    }

    if (patch.name !== undefined) {
      const targetName = patch.name.trim().toLowerCase();
      const collision = store.projects.some(
        (p) =>
          p.id !== projectId && p.name.trim().toLowerCase() === targetName
      );
      if (collision) {
        throw new ApiError({
          code: "conflict",
          message: `A project named "${patch.name.trim()}" already exists.`,
          status: 409,
        });
      }
    }

    const updated = ProjectSchema.parse({
      ...existing,
      name: patch.name !== undefined ? patch.name.trim() : existing.name,
      description:
        patch.description !== undefined
          ? patch.description
          : existing.description,
      goal: patch.goal !== undefined ? patch.goal : existing.goal,
      constraints:
        patch.constraints !== undefined
          ? patch.constraints
          : existing.constraints,
      open_questions:
        patch.open_questions !== undefined
          ? patch.open_questions
          : existing.open_questions,
      workflow_intent:
        patch.workflow_intent !== undefined
          ? patch.workflow_intent
          : existing.workflow_intent,
      updated_at: nowIso(),
    });

    store.projects[index] = updated;
    persistStore(store);
    return updated;
  },

  async deleteProject(projectId: string): Promise<void> {
    await waitLatency();
    const store = loadStore();
    store.projects = store.projects.filter((p) => p.id !== projectId);
    store.conversations = store.conversations.filter(
      (c) => c.project_id !== projectId
    );
    store.memories = store.memories.filter((m) => m.project_id !== projectId);
    store.capsules = store.capsules.filter((c) => c.project_id !== projectId);
    store.versions = store.versions.filter((v) => v.project_id !== projectId);
    store.activities = store.activities.filter(
      (a) => a.project_id !== projectId
    );
    persistStore(store);
  },

  async listConversations(projectId: string): Promise<Page<Conversation>> {
    await waitLatency();
    const store = loadStore();
    const items = store.conversations
      .filter((c) => c.project_id === projectId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map(toConversationSummary);
    return { items, total: items.length, limit: 50, offset: 0 };
  },

  async getConversation(conversationId: string): Promise<ConversationDetail> {
    await waitLatency();
    const store = loadStore();
    const conv = store.conversations.find((c) => c.id === conversationId);
    if (!conv) {
      throw new ApiError({
        code: "not_found",
        message: "Conversation not found.",
        status: 404,
      });
    }
    return structuredClone(conv);
  },

  async ingest(
    projectId: string,
    input: IngestRequest
  ): Promise<IngestResponse> {
    await waitLatency();
    const store = loadStore();
    const project = store.projects.find((p) => p.id === projectId);
    if (!project) {
      throw new ApiError({
        code: "not_found",
        message: "Project not found.",
        status: 404,
      });
    }

    let messages: ChatMessage[] = [];
    let warnings: string[] = [];
    let redactionCount = 0;
    let inferredTitle: string | undefined;

    if (typeof input.content === "string") {
      const parsed = parseAndRedactTranscript(
        input.content,
        input.source_format
      );
      messages = parsed.messages;
      warnings = parsed.warnings;
      redactionCount = parsed.redactionCount;
      inferredTitle = parsed.inferredTitle;
    } else {
      messages = input.content.map((m) => {
        const res = redactText(m.content);
        redactionCount += res.count;
        return {
          role: m.role,
          content: res.text,
          timestamp: m.timestamp,
        };
      });
    }

    const digestKey = `${projectId}:${hashMessages(messages)}`;
    const existingId = store.conversationHashes[digestKey];
    if (existingId) {
      const existing = store.conversations.find((c) => c.id === existingId);
      if (existing) {
        return IngestResponseSchema.parse({
          conversation: toConversationSummary(existing),
          warnings: [
            ...warnings,
            "Identical conversation already imported in this project.",
          ],
          duplicate: true,
        });
      }
    }

    const detailedMessages = messages.map((msg, idx) => ({
      message_index: idx,
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp,
      token_count: estimateTokens(msg.content),
    }));

    const totalTokens = detailedMessages.reduce(
      (sum, msg) => sum + msg.token_count,
      0
    );
    const title =
      input.title?.trim() ||
      inferredTitle ||
      `Conversation ${store.conversations.filter((c) => c.project_id === projectId).length + 1}`;
    const timestamp = nowIso();

    const conversationDetail: ConversationDetail = {
      id: makeId("conv"),
      project_id: projectId,
      title,
      source_provider: input.source_provider,
      source_format: input.source_format,
      message_count: detailedMessages.length,
      token_count: totalTokens,
      redaction_count: redactionCount,
      created_at: timestamp,
      messages: detailedMessages,
    };

    store.conversations.unshift(conversationDetail);
    store.conversationHashes[digestKey] = conversationDetail.id;
    project.updated_at = timestamp;
    addActivity(
      store,
      projectId,
      "conversation_imported",
      `Imported "${title}" (${detailedMessages.length} messages, ${redactionCount} redactions).`
    );
    persistStore(store);

    return IngestResponseSchema.parse({
      conversation: toConversationSummary(conversationDetail),
      warnings,
      duplicate: false,
    });
  },

  async deleteConversation(conversationId: string): Promise<void> {
    await waitLatency();
    const store = loadStore();
    store.conversations = store.conversations.filter(
      (c) => c.id !== conversationId
    );
    persistStore(store);
  },

  async extract(conversationId: string): Promise<Job> {
    await waitLatency();
    const store = loadStore();
    const conv = store.conversations.find((c) => c.id === conversationId);
    if (!conv) {
      throw new ApiError({
        code: "not_found",
        message: "Conversation not found.",
        status: 404,
      });
    }

    const totalChunks = Math.max(2, Math.min(4, Math.ceil(conv.message_count / 3)));
    const job: Job = JobSchema.parse({
      id: makeId("job"),
      type: "extraction",
      status: "queued",
      project_id: conv.project_id,
      conversation_id: conv.id,
      progress: {
        chunks_done: 0,
        chunks_total: totalChunks,
      },
      result: null,
      error: null,
      created_at: nowIso(),
      finished_at: null,
    });

    store.jobs.push(job);
    persistStore(store);
    return structuredClone(job);
  },

  async getJob(jobId: string): Promise<Job> {
    await waitLatency();
    const store = loadStore();
    const jobIndex = store.jobs.findIndex((j) => j.id === jobId);
    const job = store.jobs[jobIndex];
    if (jobIndex === -1 || !job) {
      throw new ApiError({
        code: "not_found",
        message: "Extraction job not found.",
        status: 404,
      });
    }

    if (job.status === "succeeded" || job.status === "failed") {
      return structuredClone(job);
    }

    if (simulatedFailure === "extract") {
      simulatedFailure = null;
      const failedJob: Job = JobSchema.parse({
        ...job,
        status: "failed",
        error: {
          code: "extraction_failed",
          message:
            "Simulated mock extraction error. Prior imported conversation is preserved.",
        },
        finished_at: nowIso(),
      });
      store.jobs[jobIndex] = failedJob;
      persistStore(store);
      return structuredClone(failedJob);
    }

    const nextDone = Math.min(
      job.progress.chunks_total,
      job.progress.chunks_done + 1
    );

    if (nextDone < job.progress.chunks_total) {
      const runningJob: Job = JobSchema.parse({
        ...job,
        status: "running",
        progress: {
          chunks_done: nextDone,
          chunks_total: job.progress.chunks_total,
        },
      });
      store.jobs[jobIndex] = runningJob;
      persistStore(store);
      return structuredClone(runningJob);
    }

    const conv = store.conversations.find((c) => c.id === job.conversation_id);
    const project = store.projects.find((p) => p.id === job.project_id);
    if (!conv || !project) {
      throw new ApiError({
        code: "not_found",
        message: "Project or conversation no longer exists.",
        status: 404,
      });
    }

    const candidates = inferMemoriesFromConversation(conv);
    const existingSet = new Set(
      store.memories
        .filter((m) => m.project_id === project.id && m.status !== "archived")
        .map((m) => `${m.type}:${m.content.toLowerCase()}`)
    );

    const timestamp = nowIso();
    let addedCount = 0;
    for (const candidate of candidates) {
      const sig = `${candidate.type}:${candidate.content.toLowerCase()}`;
      if (existingSet.has(sig)) {
        continue;
      }
      if (candidate.type === "architecture" && candidate.key) {
        for (const existingMem of store.memories) {
          if (
            existingMem.project_id === project.id &&
            existingMem.type === "architecture" &&
            existingMem.key === candidate.key &&
            existingMem.status === "active" &&
            !existingMem.user_edited
          ) {
            existingMem.status = "superseded";
            existingMem.updated_at = timestamp;
          }
        }
      }
      const createdMemory: Memory = MemorySchema.parse({
        ...candidate,
        id: makeId("mem"),
        created_at: timestamp,
        updated_at: timestamp,
      });
      store.memories.push(createdMemory);
      existingSet.add(sig);
      addedCount += 1;
    }

    const firstTask = store.memories.find(
      (m) =>
        m.project_id === project.id &&
        m.type === "task" &&
        m.status === "active"
    );
    if (!project.workflow_intent && firstTask) {
      project.workflow_intent = firstTask.content;
    }
    if (!project.goal) {
      project.goal = `Maintain structured context for ${project.name}`;
    }
    project.updated_at = timestamp;

    const projectMemories = store.memories.filter(
      (m) => m.project_id === project.id
    );
    const draft = ContextCapsuleSchema.parse(
      buildContextCapsule(project, projectMemories)
    );
    const draftTokens = estimateTokens(capsuleToMarkdown(draft));

    addActivity(
      store,
      project.id,
      "extraction_completed",
      `Mock extraction added ${addedCount} memory items from "${conv.title}".`
    );

    const doneJob: Job = JobSchema.parse({
      ...job,
      status: "succeeded",
      progress: {
        chunks_done: job.progress.chunks_total,
        chunks_total: job.progress.chunks_total,
      },
      result: {
        draft,
        original_token_count: conv.token_count,
        extracted_token_count: draftTokens,
        warnings: [
          "Mock extraction mode: heuristic parser used instead of a live LLM.",
        ],
      },
      finished_at: timestamp,
    });

    store.jobs[jobIndex] = doneJob;
    persistStore(store);
    return structuredClone(doneJob);
  },

  async listMemories(
    projectId: string,
    query?: MemoryQuery
  ): Promise<Page<Memory>> {
    await waitLatency();
    const store = loadStore();
    let items = store.memories.filter((m) => m.project_id === projectId);

    if (query?.status && query.status !== "all") {
      items = items.filter((m) => m.status === query.status);
    }
    if (query?.type && query.type.length > 0) {
      const types = new Set(query.type);
      items = items.filter((m) => types.has(m.type));
    }

    const sorted = [...items].sort((a, b) =>
      b.updated_at.localeCompare(a.updated_at)
    );
    return {
      items: structuredClone(sorted),
      total: sorted.length,
      limit: query?.limit ?? 100,
      offset: query?.offset ?? 0,
    };
  },

  async updateMemory(id: string, patch: MemoryPatch): Promise<Memory> {
    await waitLatency();
    const store = loadStore();
    const idx = store.memories.findIndex((m) => m.id === id);
    const existing = store.memories[idx];
    if (idx === -1 || !existing) {
      throw new ApiError({
        code: "not_found",
        message: "Memory item not found.",
        status: 404,
      });
    }

    const updated = MemorySchema.parse({
      ...existing,
      content: patch.content !== undefined ? patch.content.trim() : existing.content,
      key: patch.key !== undefined ? patch.key : existing.key,
      rationale:
        patch.rationale !== undefined ? patch.rationale : existing.rationale,
      confidence:
        patch.confidence !== undefined ? patch.confidence : existing.confidence,
      importance:
        patch.importance !== undefined ? patch.importance : existing.importance,
      task_status:
        patch.task_status !== undefined
          ? patch.task_status
          : existing.task_status,
      status: patch.status !== undefined ? patch.status : existing.status,
      user_edited: true,
      updated_at: nowIso(),
    });

    store.memories[idx] = updated;
    const actionLabel =
      patch.status === "archived"
        ? `Archived memory: "${updated.content.slice(0, 48)}"`
        : patch.status === "active" && existing.status === "archived"
          ? `Restored memory: "${updated.content.slice(0, 48)}"`
          : `Updated memory: "${updated.content.slice(0, 48)}"`;
    addActivity(store, updated.project_id, "memory_updated", actionLabel);
    persistStore(store);
    return structuredClone(updated);
  },

  async deleteMemory(id: string): Promise<void> {
    await waitLatency();
    const store = loadStore();
    const target = store.memories.find((m) => m.id === id);
    if (!target) {
      throw new ApiError({
        code: "not_found",
        message: "Memory item not found.",
        status: 404,
      });
    }
    store.memories = store.memories.filter((m) => m.id !== id);
    addActivity(
      store,
      target.project_id,
      "memory_updated",
      `Deleted memory: "${target.content.slice(0, 48)}".`
    );
    persistStore(store);
  },

  async listCapsules(projectId: string): Promise<Page<Capsule>> {
    await waitLatency();
    const store = loadStore();
    const items = store.capsules
      .filter((c) => c.project_id === projectId)
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    return {
      items: structuredClone(items),
      total: items.length,
      limit: 50,
      offset: 0,
    };
  },

  async createCapsule(
    projectId: string,
    input: CreateCapsuleRequest,
    idempotencyKey: string
  ): Promise<CapsuleWithVersion> {
    await waitLatency();
    const store = loadStore();
    const idemKey = `createCapsule:${projectId}:${idempotencyKey}`;
    const existingResponse = store.idempotency[idemKey];
    if (existingResponse) {
      return CapsuleWithVersionSchema.parse(existingResponse);
    }

    if (simulatedFailure === "save") {
      simulatedFailure = null;
      throw new ApiError({
        code: "internal_error",
        message: "Simulated save error. Unsaved changes are preserved.",
        status: 500,
      });
    }

    const project = store.projects.find((p) => p.id === projectId);
    if (!project) {
      throw new ApiError({
        code: "not_found",
        message: "Project not found.",
        status: 404,
      });
    }

    const projectMemories = store.memories.filter(
      (m) => m.project_id === projectId
    );
    const activeMemories = projectMemories.filter((m) => m.status === "active");
    if (activeMemories.length === 0) {
      throw new ApiError({
        code: "validation_error",
        message:
          "Cannot save a Capsule version with zero active memories. Restore or add at least one memory first.",
        status: 422,
      });
    }

    const targetName = input.name?.trim() || "Main";
    let capsule = input.capsule_id
      ? store.capsules.find(
          (c) => c.id === input.capsule_id && c.project_id === projectId
        )
      : store.capsules.find(
          (c) => c.project_id === projectId && c.name === targetName
        );

    const expectedBase = capsule ? capsule.latest_version : null;
    if (input.base_version !== expectedBase) {
      throw new ApiError({
        code: "version_conflict",
        message:
          "Capsule version conflict: another version was saved. Reload versions and try again.",
        status: 409,
      });
    }

    const timestamp = nowIso();
    if (!capsule) {
      capsule = {
        id: makeId("cap"),
        project_id: projectId,
        name: targetName,
        latest_version: 0,
        created_at: timestamp,
        updated_at: timestamp,
      };
      store.capsules.unshift(capsule);
    }

    const nextVersionNumber = capsule.latest_version + 1;
    const workflowIntent =
      input.workflow_intent?.trim() || project.workflow_intent;
    const payloadJson = buildContextCapsule(
      project,
      projectMemories,
      workflowIntent
    );
    const markdown = capsuleToMarkdown(payloadJson);
    const tokenCount = estimateTokens(markdown);
    const originalTokens = store.conversations
      .filter((c) => c.project_id === projectId)
      .reduce((sum, c) => sum + c.token_count, 0);
    const effectiveOriginal = originalTokens > 0 ? originalTokens : tokenCount;

    const version: CapsuleVersion = {
      id: makeId("ver"),
      capsule_id: capsule.id,
      project_id: projectId,
      version: nextVersionNumber,
      workflow_intent: workflowIntent,
      original_token_count: effectiveOriginal,
      token_count: tokenCount,
      compression_ratio: calculateCompressionRatio(
        effectiveOriginal,
        tokenCount
      ),
      payload_json: payloadJson,
      created_at: timestamp,
    };

    capsule.latest_version = nextVersionNumber;
    capsule.updated_at = timestamp;
    project.updated_at = timestamp;

    store.versions.push(version);
    addActivity(
      store,
      projectId,
      "capsule_saved",
      `Saved Capsule ${capsule.name} v${nextVersionNumber}.`
    );

    const result = CapsuleWithVersionSchema.parse({
      capsule: structuredClone(capsule),
      version: structuredClone(version),
    });
    store.idempotency[idemKey] = result;
    persistStore(store);
    return result;
  },

  async listVersions(capsuleId: string): Promise<Page<VersionSummary>> {
    await waitLatency();
    const store = loadStore();
    const items = store.versions
      .filter((v) => v.capsule_id === capsuleId)
      .sort((a, b) => b.version - a.version)
      .map(
        ({
          id,
          version,
          workflow_intent,
          original_token_count,
          token_count,
          compression_ratio,
          created_at,
        }) => ({
          id,
          version,
          workflow_intent,
          original_token_count,
          token_count,
          compression_ratio,
          created_at,
        })
      );
    return { items, total: items.length, limit: 50, offset: 0 };
  },

  async getCapsule(
    capsuleId: string,
    version?: number
  ): Promise<CapsuleWithVersion> {
    await waitLatency();
    const store = loadStore();
    const capsule = store.capsules.find((c) => c.id === capsuleId);
    if (!capsule) {
      throw new ApiError({
        code: "not_found",
        message: "Capsule not found.",
        status: 404,
      });
    }

    const targetVersion = version ?? capsule.latest_version;
    const versionRow = store.versions.find(
      (v) => v.capsule_id === capsuleId && v.version === targetVersion
    );
    if (!versionRow) {
      throw new ApiError({
        code: "not_found",
        message: `Capsule version v${targetVersion} not found.`,
        status: 404,
      });
    }

    return CapsuleWithVersionSchema.parse({
      capsule: structuredClone(capsule),
      version: structuredClone(versionRow),
    });
  },

  async transfer(
    capsuleId: string,
    input: TransferRequest,
    idempotencyKey: string
  ): Promise<TransferResponse> {
    await waitLatency();
    const store = loadStore();
    const idemKey = `transfer:${capsuleId}:${idempotencyKey}`;
    const existingResponse = store.idempotency[idemKey];
    if (existingResponse) {
      return TransferResponseSchema.parse(existingResponse);
    }

    if (simulatedFailure === "transfer") {
      simulatedFailure = null;
      throw new ApiError({
        code: "provider_timeout",
        message: "Simulated handoff generation error. Try again.",
        status: 504,
      });
    }

    const capsule = store.capsules.find((c) => c.id === capsuleId);
    if (!capsule) {
      throw new ApiError({
        code: "not_found",
        message: "Capsule not found.",
        status: 404,
      });
    }

    const targetVersionNum = input.version ?? capsule.latest_version;
    const versionRow = store.versions.find(
      (v) => v.capsule_id === capsuleId && v.version === targetVersionNum
    );
    if (!versionRow) {
      throw new ApiError({
        code: "not_found",
        message: "Capsule version not found.",
        status: 404,
      });
    }

    const rendered = buildHandoffPrompt({
      capsuleVersion: versionRow,
      sourceProvider: input.source_provider,
      targetProvider: input.target_provider,
      workflowIntent: input.workflow_intent,
      memoryIds: input.memory_ids,
    });

    const response = TransferResponseSchema.parse({
      transfer_id: makeId("xfer"),
      capsule_id: capsule.id,
      version: versionRow.version,
      source_provider: input.source_provider,
      target_provider: input.target_provider,
      handoff_prompt: rendered.handoff_prompt,
      original_token_count: rendered.original_token_count,
      token_count: rendered.token_count,
      tokens_saved: rendered.tokens_saved,
      compression_ratio: rendered.compression_ratio,
      provider_response: null,
    });

    store.idempotency[idemKey] = response;
    persistStore(store);
    return response;
  },

  async listActivity(projectId: string): Promise<ActivityEntry[]> {
    await waitLatency();
    const store = loadStore();
    return structuredClone(
      store.activities
        .filter((a) => a.project_id === projectId)
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
    );
  },
};
