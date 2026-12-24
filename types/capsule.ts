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

export const SourceProviderSchema = z.enum([
  "openai",
  "gemini",
  "anthropic",
  "deepseek",
  "other",
]);

export const MemoryItemSchema = z.strictObject({
  id: z.string(),
  type: MemoryTypeSchema,
  content: z.string().min(1),
  key: z.string().nullable(),
  rationale: z.string().nullable(),
  confidence: z.number().min(0).max(1).nullable(),
  task_status: TaskStatusSchema.nullable(),
  status: z.enum(["active", "superseded"]),
  source: z
    .strictObject({
      conversation_id: z.string(),
      message_index: z.number().int().min(0),
      excerpt: z.string(),
    })
    .nullable(),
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

export type MemoryType = z.infer<typeof MemoryTypeSchema>;
export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type SourceProvider = z.infer<typeof SourceProviderSchema>;
export type MemoryItem = z.infer<typeof MemoryItemSchema>;
export type ContextCapsule = z.infer<typeof ContextCapsuleSchema>;
