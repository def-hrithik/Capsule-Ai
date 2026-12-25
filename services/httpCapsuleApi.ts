import { z } from "zod";
import { env } from "@/lib/env";
import { ApiError } from "@/services/apiError";
import type { CapsuleApi, MemoryQuery } from "@/services/capsuleApi";
import {
  ApiErrorEnvelopeSchema,
  CapsuleSchema,
  CapsuleWithVersionSchema,
  ConversationDetailSchema,
  ConversationSchema,
  createPageSchema,
  IngestResponseSchema,
  JobSchema,
  LoginResponseSchema,
  MemorySchema,
  ProjectSchema,
  ProjectWithCountsSchema,
  TransferResponseSchema,
  VersionSummarySchema,
  type ActivityEntry,
  type Capsule,
  type CapsuleWithVersion,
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
  type Page,
  type Project,
  type ProjectWithCounts,
  type TransferRequest,
  type TransferResponse,
  type UpdateProjectRequest,
  type VersionSummary,
} from "@/types/capsule";

const TOKEN_STORAGE_KEY = "capsule_access_token";

async function requestJson<T>(
  path: string,
  schema: z.ZodType<T>,
  options: {
    method?: "GET" | "POST" | "PATCH" | "DELETE";
    body?: unknown;
    idempotencyKey?: string;
    timeoutMs?: number;
  } = {}
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
      : null;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  const res = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: AbortSignal.timeout(options.timeoutMs ?? 15000),
  });

  if (res.status === 401 && typeof window !== "undefined") {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("capsule:unauthorized"));
  }

  if (!res.ok) {
    let parsedError: z.infer<typeof ApiErrorEnvelopeSchema> | null = null;
    try {
      const json: unknown = await res.json();
      const check = ApiErrorEnvelopeSchema.safeParse(json);
      if (check.success) {
        parsedError = check.data;
      }
    } catch {
      // ignore non-JSON error
    }

    throw new ApiError({
      code: parsedError?.code ?? "http_error",
      message:
        parsedError?.message ?? `Request failed with HTTP ${res.status}.`,
      status: res.status,
      requestId:
        parsedError?.request_id ?? res.headers.get("X-Request-ID") ?? "unknown",
      details: parsedError?.details ?? [],
    });
  }

  const data: unknown = await res.json();
  return schema.parse(data);
}

async function requestVoid(path: string, method: "DELETE"): Promise<void> {
  const token =
    typeof window !== "undefined"
      ? window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
      : null;

  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
    method,
    headers,
    signal: AbortSignal.timeout(15000),
  });

  if (res.status === 401 && typeof window !== "undefined") {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent("capsule:unauthorized"));
  }

  if (!res.ok) {
    throw new ApiError({
      code: "http_error",
      message: `Request failed with HTTP ${res.status}.`,
      status: res.status,
    });
  }
}

export const httpCapsuleApi: CapsuleApi = {
  async login(input: LoginRequest): Promise<LoginResponse> {
    const res = await requestJson("/auth/login", LoginResponseSchema, {
      method: "POST",
      body: input,
    });
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, res.access_token);
    }
    return res;
  },

  listProjects(): Promise<Page<ProjectWithCounts>> {
    return requestJson(
      "/projects",
      createPageSchema(ProjectWithCountsSchema)
    );
  },

  getProject(projectId: string): Promise<ProjectWithCounts> {
    return requestJson(`/projects/${projectId}`, ProjectWithCountsSchema);
  },

  createProject(input: CreateProjectRequest): Promise<Project> {
    return requestJson("/projects", ProjectSchema, {
      method: "POST",
      body: input,
    });
  },

  updateProject(
    projectId: string,
    patch: UpdateProjectRequest
  ): Promise<Project> {
    return requestJson(`/projects/${projectId}`, ProjectSchema, {
      method: "PATCH",
      body: patch,
    });
  },

  deleteProject(projectId: string): Promise<void> {
    return requestVoid(`/projects/${projectId}`, "DELETE");
  },

  listConversations(projectId: string): Promise<Page<Conversation>> {
    return requestJson(
      `/projects/${projectId}/conversations`,
      createPageSchema(ConversationSchema)
    );
  },

  getConversation(conversationId: string): Promise<ConversationDetail> {
    return requestJson(
      `/conversations/${conversationId}`,
      ConversationDetailSchema
    );
  },

  ingest(projectId: string, input: IngestRequest): Promise<IngestResponse> {
    return requestJson(
      `/projects/${projectId}/conversations/ingest`,
      IngestResponseSchema,
      { method: "POST", body: input }
    );
  },

  deleteConversation(conversationId: string): Promise<void> {
    return requestVoid(`/conversations/${conversationId}`, "DELETE");
  },

  extract(conversationId: string): Promise<Job> {
    return requestJson(`/conversations/${conversationId}/extract`, JobSchema, {
      method: "POST",
      body: { force: false },
    });
  },

  getJob(jobId: string): Promise<Job> {
    return requestJson(`/jobs/${jobId}`, JobSchema);
  },

  listMemories(projectId: string, query?: MemoryQuery): Promise<Page<Memory>> {
    const params = new URLSearchParams();
    if (query?.status && query.status !== "all") {
      params.set("status", query.status);
    }
    if (query?.type) {
      for (const t of query.type) {
        params.append("type", t);
      }
    }
    const qs = params.toString();
    return requestJson(
      `/projects/${projectId}/memories${qs ? `?${qs}` : ""}`,
      createPageSchema(MemorySchema)
    );
  },

  updateMemory(id: string, patch: MemoryPatch): Promise<Memory> {
    return requestJson(`/memories/${id}`, MemorySchema, {
      method: "PATCH",
      body: patch,
    });
  },

  deleteMemory(id: string): Promise<void> {
    return requestVoid(`/memories/${id}`, "DELETE");
  },

  listCapsules(projectId: string): Promise<Page<Capsule>> {
    return requestJson(
      `/projects/${projectId}/capsules`,
      createPageSchema(CapsuleSchema)
    );
  },

  createCapsule(
    projectId: string,
    input: CreateCapsuleRequest,
    idempotencyKey: string
  ): Promise<CapsuleWithVersion> {
    return requestJson(
      `/projects/${projectId}/capsules`,
      CapsuleWithVersionSchema,
      {
        method: "POST",
        body: input,
        idempotencyKey,
      }
    );
  },

  listVersions(capsuleId: string): Promise<Page<VersionSummary>> {
    return requestJson(
      `/capsules/${capsuleId}/versions`,
      createPageSchema(VersionSummarySchema)
    );
  },

  getCapsule(
    capsuleId: string,
    version?: number
  ): Promise<CapsuleWithVersion> {
    const qs = version !== undefined ? `?version=${version}` : "";
    return requestJson(
      `/capsules/${capsuleId}${qs}`,
      CapsuleWithVersionSchema
    );
  },

  transfer(
    capsuleId: string,
    input: TransferRequest,
    idempotencyKey: string
  ): Promise<TransferResponse> {
    return requestJson(`/capsules/${capsuleId}/transfer`, TransferResponseSchema, {
      method: "POST",
      body: input,
      idempotencyKey,
      timeoutMs: 100000,
    });
  },

  listActivity(): Promise<ActivityEntry[]> {
    return Promise.resolve([]);
  },
};
