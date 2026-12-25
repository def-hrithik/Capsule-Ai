import { calculateCompressionRatio, estimateTokens } from "@/lib/tokens";
import type {
  CapsuleVersion,
  ContextCapsule,
  Memory,
  MemoryItem,
  Project,
  SourceProvider,
  TargetProvider,
} from "@/types/capsule";

export function projectMemory(memories: readonly Memory[]): {
  architecture: Record<string, string>;
  technical_decisions: ContextCapsule["technical_decisions"];
  current_tasks: ContextCapsule["current_tasks"];
  conventions: string[];
  memory: MemoryItem[];
} {
  const architecture: Record<string, string> = {};
  const technical_decisions: ContextCapsule["technical_decisions"] = [];
  const current_tasks: ContextCapsule["current_tasks"] = [];
  const conventions: string[] = [];
  const memory: MemoryItem[] = [];

  for (const item of memories) {
    if (item.status !== "archived") {
      memory.push({
        id: item.id,
        type: item.type,
        content: item.content,
        key: item.key,
        rationale: item.rationale,
        confidence: item.confidence,
        task_status: item.task_status,
        status: item.status,
        source: item.source,
      });
    }

    if (item.status !== "active") {
      continue;
    }

    if (item.type === "architecture") {
      const archKey = item.key?.trim() || "component";
      architecture[archKey] = item.content;
    } else if (item.type === "decision") {
      technical_decisions.push({
        decision: item.content,
        reason: item.rationale ?? "",
        confidence: item.confidence ?? 0,
      });
    } else if (item.type === "task") {
      current_tasks.push({
        task: item.content,
        status: item.task_status ?? "pending",
      });
    } else if (item.type === "preference") {
      conventions.push(item.content);
    }
  }

  return {
    architecture,
    technical_decisions,
    current_tasks,
    conventions,
    memory,
  };
}

export function buildContextCapsule(
  project: Pick<Project, "name" | "goal" | "constraints" | "open_questions" | "workflow_intent">,
  memories: readonly Memory[],
  workflowIntentOverride?: string
): ContextCapsule {
  const projected = projectMemory(memories);
  return {
    capsule_version: "1.0",
    project: {
      name: project.name,
      goal: project.goal,
      constraints: [...project.constraints],
    },
    architecture: projected.architecture,
    technical_decisions: projected.technical_decisions,
    current_tasks: projected.current_tasks,
    conventions: projected.conventions,
    workflow_intent: workflowIntentOverride ?? project.workflow_intent,
    open_questions: [...project.open_questions],
    memory: projected.memory,
  };
}

export function capsuleToMarkdown(capsule: ContextCapsule): string {
  const lines: string[] = [];
  lines.push(`# Context Capsule: ${capsule.project.name}`);
  lines.push("");

  lines.push("## Goal");
  lines.push(capsule.project.goal || "_No project goal specified._");
  lines.push("");

  if (capsule.project.constraints.length > 0) {
    lines.push("## Constraints");
    for (const c of capsule.project.constraints) {
      lines.push(`- ${c}`);
    }
    lines.push("");
  }

  const archEntries = Object.entries(capsule.architecture);
  if (archEntries.length > 0) {
    lines.push("## Stack");
    for (const [key, val] of archEntries) {
      lines.push(`- **${key}:** ${val}`);
    }
    lines.push("");
  }

  if (capsule.technical_decisions.length > 0) {
    lines.push("## Decisions");
    for (const d of capsule.technical_decisions) {
      lines.push(
        d.reason ? `- **${d.decision}** — ${d.reason}` : `- **${d.decision}**`
      );
    }
    lines.push("");
  }

  const openTasks = capsule.current_tasks.filter(
    (t) => t.status !== "completed"
  );
  if (openTasks.length > 0) {
    lines.push("## Open tasks");
    for (const t of openTasks) {
      lines.push(`- [${t.status}] ${t.task}`);
    }
    lines.push("");
  }

  if (capsule.conventions.length > 0) {
    lines.push("## Conventions");
    for (const conv of capsule.conventions) {
      lines.push(`- ${conv}`);
    }
    lines.push("");
  }

  if (capsule.open_questions.length > 0) {
    lines.push("## Open questions");
    for (const q of capsule.open_questions) {
      lines.push(`- ${q}`);
    }
    lines.push("");
  }

  lines.push("## Next step");
  lines.push(capsule.workflow_intent || "_No workflow intent specified._");

  return lines.join("\n").trim();
}

const PROVIDER_DISPLAY: Record<SourceProvider, string> = {
  openai: "ChatGPT (OpenAI)",
  gemini: "Gemini",
  anthropic: "Claude (Anthropic)",
  deepseek: "DeepSeek",
  other: "External chat",
};

export function buildHandoffPrompt(params: {
  capsuleVersion: CapsuleVersion;
  sourceProvider: SourceProvider;
  targetProvider: TargetProvider;
  workflowIntent: string;
  memoryIds: string[] | null;
}): {
  handoff_prompt: string;
  original_token_count: number;
  token_count: number;
  tokens_saved: number;
  compression_ratio: number;
} {
  const {
    capsuleVersion,
    sourceProvider,
    targetProvider,
    workflowIntent,
    memoryIds,
  } = params;
  const payload = capsuleVersion.payload_json;
  const selectedSet = memoryIds !== null ? new Set(memoryIds) : null;

  const activeItems = payload.memory.filter((m) => m.status === "active");
  const scopedItems =
    selectedSet !== null
      ? activeItems.filter((m) => selectedSet.has(m.id))
      : activeItems;

  const archEntries = scopedItems.filter((m) => m.type === "architecture");
  const decisionItems = scopedItems.filter((m) => m.type === "decision");
  const taskItems = scopedItems.filter(
    (m) => m.type === "task" && m.task_status !== "completed"
  );
  // Mandatory project goal, constraints, and conventions are preserved per API_SPECIFICATION.md §6
  const conventionItems = activeItems.filter((m) => m.type === "preference");

  const lines: string[] = [
    `<!-- Capsule v${capsuleVersion.version} Handoff: ${PROVIDER_DISPLAY[sourceProvider]} -> ${PROVIDER_DISPLAY[targetProvider]} -->`,
    `Continue this software project in ${PROVIDER_DISPLAY[targetProvider]}. The facts below reflect verified project context rather than conversation filler.`,
    "",
    `## Project: ${payload.project.name}`,
    payload.project.goal || "_No goal set._",
    "",
  ];

  if (payload.project.constraints.length > 0) {
    lines.push("## Constraints (mandatory)");
    for (const c of payload.project.constraints) {
      lines.push(`- ${c}`);
    }
    lines.push("");
  }

  if (archEntries.length > 0) {
    lines.push("## Architecture");
    for (const item of archEntries) {
      lines.push(`- **${item.key ?? "component"}:** ${item.content}`);
    }
    lines.push("");
  }

  if (decisionItems.length > 0) {
    lines.push("## Active decisions");
    for (const d of decisionItems) {
      lines.push(
        d.rationale ? `- **${d.content}** — ${d.rationale}` : `- **${d.content}**`
      );
    }
    lines.push("");
  }

  if (taskItems.length > 0) {
    lines.push("## Relevant tasks");
    for (const t of taskItems) {
      lines.push(`- [${t.task_status ?? "pending"}] ${t.content}`);
    }
    lines.push("");
  }

  if (conventionItems.length > 0) {
    lines.push("## Conventions (mandatory)");
    for (const conv of conventionItems) {
      lines.push(`- ${conv.content}`);
    }
    lines.push("");
  }

  if (payload.open_questions.length > 0) {
    lines.push("## Open questions");
    for (const q of payload.open_questions) {
      lines.push(`- ${q}`);
    }
    lines.push("");
  }

  lines.push("## Next workflow intent");
  lines.push(workflowIntent.trim() || payload.workflow_intent);

  const handoffPrompt = lines.join("\n").trim();
  const handoffTokens = estimateTokens(handoffPrompt);
  const originalTokens = capsuleVersion.original_token_count;

  return {
    handoff_prompt: handoffPrompt,
    original_token_count: originalTokens,
    token_count: handoffTokens,
    tokens_saved: Math.max(0, originalTokens - handoffTokens),
    compression_ratio: calculateCompressionRatio(originalTokens, handoffTokens),
  };
}
