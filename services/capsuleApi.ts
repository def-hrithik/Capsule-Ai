import { env } from "@/lib/env";
import { httpCapsuleApi } from "@/services/httpCapsuleApi";
import { mockCapsuleApi } from "@/services/mockCapsuleApi";
import type {
  ActivityEntry,
  Capsule,
  CapsuleWithVersion,
  Conversation,
  ConversationDetail,
  CreateCapsuleRequest,
  CreateProjectRequest,
  IngestRequest,
  IngestResponse,
  Job,
  LoginRequest,
  LoginResponse,
  Memory,
  MemoryPatch,
  MemoryStatus,
  MemoryType,
  Page,
  Project,
  ProjectWithCounts,
  TransferRequest,
  TransferResponse,
  UpdateProjectRequest,
  VersionSummary,
} from "@/types/capsule";

export interface MemoryQuery {
  type?: MemoryType[];
  status?: MemoryStatus | "all";
  limit?: number;
  offset?: number;
}

export interface CapsuleApi {
  login(input: LoginRequest): Promise<LoginResponse>;
  listProjects(): Promise<Page<ProjectWithCounts>>;
  getProject(projectId: string): Promise<ProjectWithCounts>;
  createProject(input: CreateProjectRequest): Promise<Project>;
  updateProject(
    projectId: string,
    patch: UpdateProjectRequest
  ): Promise<Project>;
  deleteProject(projectId: string): Promise<void>;

  listConversations(projectId: string): Promise<Page<Conversation>>;
  getConversation(conversationId: string): Promise<ConversationDetail>;
  ingest(projectId: string, input: IngestRequest): Promise<IngestResponse>;
  deleteConversation(conversationId: string): Promise<void>;

  extract(conversationId: string): Promise<Job>;
  getJob(jobId: string): Promise<Job>;

  listMemories(projectId: string, query?: MemoryQuery): Promise<Page<Memory>>;
  updateMemory(id: string, patch: MemoryPatch): Promise<Memory>;
  deleteMemory(id: string): Promise<void>;

  listCapsules(projectId: string): Promise<Page<Capsule>>;
  createCapsule(
    projectId: string,
    input: CreateCapsuleRequest,
    idempotencyKey: string
  ): Promise<CapsuleWithVersion>;
  listVersions(capsuleId: string): Promise<Page<VersionSummary>>;
  getCapsule(
    capsuleId: string,
    version?: number
  ): Promise<CapsuleWithVersion>;

  transfer(
    capsuleId: string,
    input: TransferRequest,
    idempotencyKey: string
  ): Promise<TransferResponse>;

  listActivity(projectId: string): Promise<ActivityEntry[]>;
}

export const capsuleApi: CapsuleApi =
  env.NEXT_PUBLIC_API_MODE === "live" ? httpCapsuleApi : mockCapsuleApi;
