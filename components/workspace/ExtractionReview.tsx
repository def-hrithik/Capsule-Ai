"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { MemoryItemCard } from "@/components/workspace/MemoryItemCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type {
  Conversation,
  Memory,
  MemoryPatch,
  MemoryType,
  Project,
  UpdateProjectRequest,
} from "@/types/capsule";

export interface ExtractionReviewProps {
  project: Project;
  memories: readonly Memory[];
  conversations: readonly Conversation[];
  isSaving: boolean;
  onUpdateProject: (patch: UpdateProjectRequest) => Promise<void>;
  onUpdateMemory: (id: string, patch: MemoryPatch) => Promise<void>;
  onDeleteMemory: (id: string) => Promise<void>;
  onDirtyChange: (isDirty: boolean) => void;
  onGoToIngest: () => void;
}

export function ExtractionReview({
  project,
  memories,
  conversations,
  isSaving,
  onUpdateProject,
  onUpdateMemory,
  onDeleteMemory,
  onDirtyChange,
  onGoToIngest,
}: ExtractionReviewProps) {
  const [typeFilter, setTypeFilter] = React.useState<"all" | MemoryType>("all");
  const [statusFilter, setStatusFilter] = React.useState<"visible" | "archived">(
    "visible"
  );
  const [selectedMemoryId, setSelectedMemoryId] = React.useState<string | null>(
    null
  );

  const [goal, setGoal] = React.useState(project.goal);
  const [constraintsText, setConstraintsText] = React.useState(
    project.constraints.join("\n")
  );
  const [questionsText, setQuestionsText] = React.useState(
    project.open_questions.join("\n")
  );
  const [workflowIntent, setWorkflowIntent] = React.useState(
    project.workflow_intent
  );

  const computeDirty = (next: {
    goal?: string;
    constraintsText?: string;
    questionsText?: string;
    workflowIntent?: string;
  }) => {
    const g = next.goal ?? goal;
    const c = next.constraintsText ?? constraintsText;
    const q = next.questionsText ?? questionsText;
    const w = next.workflowIntent ?? workflowIntent;
    return (
      g !== project.goal ||
      c !== project.constraints.join("\n") ||
      q !== project.open_questions.join("\n") ||
      w !== project.workflow_intent
    );
  };

  const isDirty = computeDirty({});

  const conversationMap = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const c of conversations) {
      map.set(c.id, c.title);
    }
    return map;
  }, [conversations]);

  const filteredMemories = React.useMemo(() => {
    return memories.filter((item) => {
      const statusOk =
        statusFilter === "visible"
          ? item.status === "active" || item.status === "superseded"
          : item.status === "archived";
      const typeOk = typeFilter === "all" || item.type === typeFilter;
      return statusOk && typeOk;
    });
  }, [memories, statusFilter, typeFilter]);

  const selectedMemory = React.useMemo(
    () => memories.find((m) => m.id === selectedMemoryId) ?? null,
    [memories, selectedMemoryId]
  );

  const handleSaveProjectFields = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProject({
      goal: goal.trim(),
      constraints: constraintsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
      open_questions: questionsText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length > 0),
      workflow_intent: workflowIntent.trim(),
    });
  };

  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* Project-level metadata editor */}
      <form
        onSubmit={handleSaveProjectFields}
        className="flex min-w-0 flex-col gap-4 rounded-[12px] border border-border bg-surface p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              Project context
            </h2>
            <p className="text-xs text-foreground-secondary">
              Changes reflect immediately in the Capsule draft.
            </p>
          </div>
          <Button
            type="submit"
            size="sm"
            disabled={!isDirty || isSaving}
            className="min-h-11 gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary-hover sm:min-h-8"
          >
            <Check className="size-3.5" />
            <span>{isDirty ? "Save context" : "Context saved"}</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="review-goal"
              className="text-xs font-medium text-foreground"
            >
              Project goal
            </label>
            <Input
              id="review-goal"
              value={goal}
              onChange={(e) => {
                const val = e.target.value;
                setGoal(val);
                onDirtyChange(computeDirty({ goal: val }));
              }}
              placeholder="Core objective for this project"
            />
          </div>

          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label
              htmlFor="review-intent"
              className="text-xs font-medium text-foreground"
            >
              Workflow intent (next step)
            </label>
            <Input
              id="review-intent"
              value={workflowIntent}
              onChange={(e) => {
                const val = e.target.value;
                setWorkflowIntent(val);
                onDirtyChange(computeDirty({ workflowIntent: val }));
              }}
              placeholder="What are you working on next?"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-constraints"
              className="text-xs font-medium text-foreground"
            >
              Constraints (one per line)
            </label>
            <Textarea
              id="review-constraints"
              value={constraintsText}
              onChange={(e) => {
                const val = e.target.value;
                setConstraintsText(val);
                onDirtyChange(computeDirty({ constraintsText: val }));
              }}
              rows={3}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="review-questions"
              className="text-xs font-medium text-foreground"
            >
              Open questions (one per line)
            </label>
            <Textarea
              id="review-questions"
              value={questionsText}
              onChange={(e) => {
                const val = e.target.value;
                setQuestionsText(val);
                onDirtyChange(computeDirty({ questionsText: val }));
              }}
              rows={3}
            />
          </div>
        </div>
      </form>

      {/* Memory review & filter controls */}
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-semibold text-foreground">
            Extracted memories ({filteredMemories.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={statusFilter === "visible" ? "secondary" : "ghost"}
              onClick={() => setStatusFilter("visible")}
              className="min-h-11 rounded-[10px] text-xs sm:min-h-8"
            >
              Active &amp; superseded
            </Button>
            <Button
              type="button"
              size="sm"
              variant={statusFilter === "archived" ? "secondary" : "ghost"}
              onClick={() => setStatusFilter("archived")}
              className="min-h-11 rounded-[10px] text-xs sm:min-h-8"
            >
              Excluded (
              {memories.filter((m) => m.status === "archived").length})
            </Button>
          </div>
        </div>

        <Tabs
          value={typeFilter}
          onValueChange={(val) => {
            if (
              val === "all" ||
              val === "architecture" ||
              val === "decision" ||
              val === "task" ||
              val === "preference"
            ) {
              setTypeFilter(val);
            }
          }}
        >
          <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 rounded-[10px] border border-border bg-surface-secondary p-1">
            <TabsTrigger value="all" className="rounded-[7px] px-3 py-1.5 text-xs">
              All
            </TabsTrigger>
            <TabsTrigger
              value="architecture"
              className="rounded-[7px] px-3 py-1.5 text-xs"
            >
              Architecture
            </TabsTrigger>
            <TabsTrigger
              value="decision"
              className="rounded-[7px] px-3 py-1.5 text-xs"
            >
              Decisions
            </TabsTrigger>
            <TabsTrigger
              value="task"
              className="rounded-[7px] px-3 py-1.5 text-xs"
            >
              Tasks
            </TabsTrigger>
            <TabsTrigger
              value="preference"
              className="rounded-[7px] px-3 py-1.5 text-xs"
            >
              Conventions
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {selectedMemory ? (
          <div className="rounded-[10px] border border-primary/40 bg-surface-secondary p-3.5 text-xs">
            <div className="flex items-center justify-between gap-2 font-mono text-primary">
              <span>Selected provenance</span>
              <button
                type="button"
                onClick={() => setSelectedMemoryId(null)}
                className="underline"
              >
                Clear
              </button>
            </div>
            {selectedMemory.source ? (
              <p className="mt-1 font-mono text-foreground-secondary">
                {conversationMap.get(selectedMemory.source.conversation_id) ??
                  "Conversation"}{" "}
                · Message {selectedMemory.source.message_index}: &ldquo;
                {selectedMemory.source.excerpt}&rdquo;
              </p>
            ) : (
              <p className="mt-1 font-mono text-text-muted">
                Source unavailable
              </p>
            )}
          </div>
        ) : null}

        {filteredMemories.length === 0 ? (
          <EmptyState
            title={
              statusFilter === "archived"
                ? "No excluded memories"
                : "No memories in this category"
            }
            description={
              statusFilter === "archived"
                ? "Excluded items appear here so you can restore them anytime."
                : "Import and extract a conversation to populate project memories."
            }
            action={
              statusFilter === "visible" ? (
                <Button
                  type="button"
                  onClick={onGoToIngest}
                  className="min-h-11 rounded-[10px] bg-primary text-primary-foreground hover:bg-primary-hover sm:min-h-9"
                >
                  Import conversation
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filteredMemories.map((item) => (
              <MemoryItemCard
                key={item.id}
                item={item}
                isSelected={item.id === selectedMemoryId}
                isSaving={isSaving}
                conversationTitle={
                  item.source
                    ? conversationMap.get(item.source.conversation_id)
                    : undefined
                }
                onSelect={(id) =>
                  setSelectedMemoryId((cur) => (cur === id ? null : id))
                }
                onUpdate={onUpdateMemory}
                onDelete={onDeleteMemory}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
