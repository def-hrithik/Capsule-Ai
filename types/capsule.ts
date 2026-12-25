import { z } from "zod";

export const MemoryTypeSchema = z.enum([
  "decision",
  "task",
  "preference",
  "architecture",
]);

export const TaskStatusSchema = z.enum([
  "pending",
  "in_progress",
  "completed",
]);

export const MemoryStatusSchema = z.enum([
  "active",
  "superseded",
  "archived",
]);

export const SourceProviderSchema = z.enum([
  "openai",
  "gemini",
  "anthropic",
  "deepseek",
  "other",
]);

export const TargetProviderSchema = z.enum(["openai", "gemini"]);

export const SourceFormatSchema = z.enum([
  "paste",
  "chatgpt_export",
  "messages",
]);

export const MemorySourceSchema = z.strictObject({
  conversation_id: z.string(),
  message_index: z.number().int().min(0),
  excerpt: z.string(),
});

export const MemoryItemSchema = z.strictObject({
  id: z.string(),
  type: MemoryTypeSchema,
  content: z.string().min(1),
  key: z.string().nullable(),
  rationale: z.string().nullable(),
  confidence: z.number().min(0).max(1).nullable(),
  task_status: TaskStatusSchema.nullable(),
  status: z.enum(["active", "superseded"]),
  source: MemorySourceSchema.nullable(),
});

export const MemorySchema = z.strictObject({
  id: z.string(),
  project_id: z.string(),
  type: MemoryTypeSchema,
  content: z.string().min(1).max(2000),
  key: z.string().nullable(),
  rationale: z.string().nullable(),
  confidence: z.number().min(0).max(1).nullable(),
  task_status: TaskStatusSchema.nullable(),
  status: MemoryStatusSchema,
  source: MemorySourceSchema.nullable(),
  importance: z.number().min(0).max(1),
  user_edited: z.boolean(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const ContextCapsuleSchema = z.strictObject({
  capsule_version: z.literal("1.0"),
  project: z.strictObject({
    name: z.string(),
    goal: z.string(),
    constraints: z.array(z.string()),
  }),
  architecture: z.record(z.string(), z.string()),
  technical_decisions: z.array(
    z.strictObject({
      decision: z.string(),
      reason: z.string(),
      confidence: z.number().min(0).max(1),
    })
  ),
  current_tasks: z.array(
    z.strictObject({
      task: z.string(),
      status: TaskStatusSchema,
    })
  ),
  conventions: z.array(z.string()),
  workflow_intent: z.string(),
  open_questions: z.array(z.string()),
  memory: z.array(MemoryItemSchema),
});

export const CapsuleSchema = z.strictObject({
  id: z.string(),
  project_id: z.string(),
  name: z.string(),
  latest_version: z.number().int().min(0),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const CapsuleVersionSchema = z.strictObject({
  id: z.string(),
  capsule_id: z.string(),
  project_id: z.string(),
  version: z.number().int().positive(),
  workflow_intent: z.string(),
  original_token_count: z.number().int().min(0),
  token_count: z.number().int().positive(),
  compression_ratio: z.number(),
  payload_json: ContextCapsuleSchema,
  created_at: z.iso.datetime({ offset: true }),
});

export const VersionSummarySchema = z.strictObject({
  id: z.string(),
  version: z.number().int().positive(),
  workflow_intent: z.string(),
  original_token_count: z.number().int().min(0),
  token_count: z.number().int().positive(),
  compression_ratio: z.number(),
  created_at: z.iso.datetime({ offset: true }),
});

export const CapsuleWithVersionSchema = z.strictObject({
  capsule: CapsuleSchema,
  version: CapsuleVersionSchema,
});

export const ChatMessageSchema = z.strictObject({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  timestamp: z.string().nullable(),
});

export const ProjectSchema = z.strictObject({
  id: z.string(),
  name: z.string().min(1).max(120),
  description: z.string().max(2000).nullable(),
  goal: z.string().max(2000),
  constraints: z.array(z.string()).max(50),
  open_questions: z.array(z.string()).max(50),
  workflow_intent: z.string().max(500),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
});

export const ProjectCountsSchema = z.strictObject({
  conversations: z.number().int().min(0),
  memories: z.number().int().min(0),
  capsules: z.number().int().min(0),
});

export const ProjectWithCountsSchema = ProjectSchema.extend({
  counts: ProjectCountsSchema,
});

export const ConversationSchema = z.strictObject({
  id: z.string(),
  project_id: z.string(),
  title: z.string(),
  source_provider: SourceProviderSchema,
  source_format: SourceFormatSchema,
  message_count: z.number().int().positive(),
  token_count: z.number().int().min(0),
  redaction_count: z.number().int().min(0),
  created_at: z.iso.datetime({ offset: true }),
});

export const ConversationMessageSchema = z.strictObject({
  message_index: z.number().int().min(0),
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
  timestamp: z.string().nullable(),
  token_count: z.number().int().min(0),
});

export const ConversationDetailSchema = ConversationSchema.extend({
  messages: z.array(ConversationMessageSchema),
});

export const IngestRequestSchema = z.strictObject({
  source_format: SourceFormatSchema,
  source_provider: SourceProviderSchema,
  title: z.string().max(200).optional(),
  content: z.union([z.string(), z.array(ChatMessageSchema)]),
});

export const IngestResponseSchema = z.strictObject({
  conversation: ConversationSchema,
  warnings: z.array(z.string()),
  duplicate: z.boolean(),
});

export const JobProgressSchema = z.strictObject({
  chunks_done: z.number().int().min(0),
  chunks_total: z.number().int().min(0),
});

export const ExtractionResultSchema = z.strictObject({
  draft: ContextCapsuleSchema,
  original_token_count: z.number().int().min(0),
  extracted_token_count: z.number().int().min(0),
  warnings: z.array(z.string()),
});

export const JobSchema = z.strictObject({
  id: z.string(),
  type: z.literal("extraction"),
  status: z.enum(["queued", "running", "succeeded", "failed"]),
  project_id: z.string(),
  conversation_id: z.string(),
  progress: JobProgressSchema,
  result: ExtractionResultSchema.nullable(),
  error: z
    .strictObject({
      code: z.string(),
      message: z.string(),
    })
    .nullable(),
  created_at: z.iso.datetime({ offset: true }),
  finished_at: z.iso.datetime({ offset: true }).nullable(),
});

export const CreateProjectRequestSchema = z.strictObject({
  name: z.string().trim().min(1).max(120),
  description: z.string().max(2000).nullable().optional(),
  goal: z.string().max(2000).optional(),
  constraints: z.array(z.string()).max(50).optional(),
});

export const UpdateProjectRequestSchema = z.strictObject({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().max(2000).nullable().optional(),
  goal: z.string().max(2000).optional(),
  constraints: z.array(z.string()).max(50).optional(),
  open_questions: z.array(z.string()).max(50).optional(),
  workflow_intent: z.string().max(500).optional(),
});

export const MemoryPatchSchema = z.strictObject({
  content: z.string().min(1).max(2000).optional(),
  key: z.string().nullable().optional(),
  rationale: z.string().nullable().optional(),
  confidence: z.number().min(0).max(1).nullable().optional(),
  importance: z.number().min(0).max(1).optional(),
  task_status: TaskStatusSchema.nullable().optional(),
  status: MemoryStatusSchema.optional(),
});

export const CreateCapsuleRequestSchema = z.strictObject({
  capsule_id: z.string().nullable(),
  name: z.string().nullable(),
  base_version: z.number().int().positive().nullable(),
  workflow_intent: z.string().max(500).optional(),
});

export const TransferRequestSchema = z.strictObject({
  version: z.number().int().positive().optional(),
  source_provider: SourceProviderSchema,
  target_provider: TargetProviderSchema,
  workflow_intent: z.string().min(1).max(500),
  memory_ids: z.array(z.string()).nullable(),
  top_k: z.number().int().min(1).max(50).optional(),
  dry_run: z.boolean().default(true),
});

export const TransferResponseSchema = z.strictObject({
  transfer_id: z.string(),
  capsule_id: z.string(),
  version: z.number().int().positive(),
  source_provider: SourceProviderSchema,
  target_provider: TargetProviderSchema,
  handoff_prompt: z.string(),
  original_token_count: z.number().int().min(0),
  token_count: z.number().int().min(0),
  tokens_saved: z.number().int(),
  compression_ratio: z.number(),
  provider_response: z
    .strictObject({
      model: z.string(),
      text: z.string(),
      input_tokens: z.number().int(),
      output_tokens: z.number().int(),
      latency_ms: z.number().int(),
    })
    .nullable(),
});

export const ActivityEntrySchema = z.strictObject({
  id: z.string(),
  project_id: z.string(),
  type: z.enum([
    "conversation_imported",
    "extraction_completed",
    "memory_updated",
    "capsule_saved",
    "capsule_transferred",
  ]),
  description: z.string(),
  created_at: z.iso.datetime({ offset: true }),
});

export const LoginRequestSchema = z.strictObject({
  email: z.string().email().max(254),
  password: z.string().min(10).max(128),
});

export const LoginResponseSchema = z.strictObject({
  access_token: z.string(),
  token_type: z.literal("bearer"),
  expires_in: z.number().int().positive(),
});

export const ApiErrorDetailSchema = z.strictObject({
  field: z.string(),
  issue: z.string(),
});

export const ApiErrorEnvelopeSchema = z.strictObject({
  code: z.string(),
  message: z.string(),
  details: z.array(ApiErrorDetailSchema),
  request_id: z.string(),
});

export function createPageSchema<T extends z.ZodTypeAny>(itemSchema: T) {
  return z.strictObject({
    items: z.array(itemSchema),
    total: z.number().int().min(0),
    limit: z.number().int().min(1),
    offset: z.number().int().min(0),
  });
}

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export type MemoryType = z.infer<typeof MemoryTypeSchema>;
export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type MemoryStatus = z.infer<typeof MemoryStatusSchema>;
export type SourceProvider = z.infer<typeof SourceProviderSchema>;
export type TargetProvider = z.infer<typeof TargetProviderSchema>;
export type SourceFormat = z.infer<typeof SourceFormatSchema>;
export type MemorySource = z.infer<typeof MemorySourceSchema>;
export type MemoryItem = z.infer<typeof MemoryItemSchema>;
export type Memory = z.infer<typeof MemorySchema>;
export type ContextCapsule = z.infer<typeof ContextCapsuleSchema>;
export type Capsule = z.infer<typeof CapsuleSchema>;
export type CapsuleVersion = z.infer<typeof CapsuleVersionSchema>;
export type VersionSummary = z.infer<typeof VersionSummarySchema>;
export type CapsuleWithVersion = z.infer<typeof CapsuleWithVersionSchema>;
export type ChatMessage = z.infer<typeof ChatMessageSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ProjectCounts = z.infer<typeof ProjectCountsSchema>;
export type ProjectWithCounts = z.infer<typeof ProjectWithCountsSchema>;
export type Conversation = z.infer<typeof ConversationSchema>;
export type ConversationMessage = z.infer<typeof ConversationMessageSchema>;
export type ConversationDetail = z.infer<typeof ConversationDetailSchema>;
export type IngestRequest = z.infer<typeof IngestRequestSchema>;
export type IngestResponse = z.infer<typeof IngestResponseSchema>;
export type Job = z.infer<typeof JobSchema>;
export type CreateProjectRequest = z.infer<typeof CreateProjectRequestSchema>;
export type UpdateProjectRequest = z.infer<typeof UpdateProjectRequestSchema>;
export type MemoryPatch = z.infer<typeof MemoryPatchSchema>;
export type CreateCapsuleRequest = z.infer<typeof CreateCapsuleRequestSchema>;
export type TransferRequest = z.infer<typeof TransferRequestSchema>;
export type TransferResponse = z.infer<typeof TransferResponseSchema>;
export type ActivityEntry = z.infer<typeof ActivityEntrySchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type ApiErrorEnvelope = z.infer<typeof ApiErrorEnvelopeSchema>;
