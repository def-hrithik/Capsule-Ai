"use client";

import * as React from "react";
import { Archive, ChevronDown, ChevronUp, Pencil, RotateCcw, Trash2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type {
  Memory,
  MemoryPatch,
  MemoryType,
  TaskStatus,
} from "@/types/capsule";

export interface MemoryItemCardProps {
  item: Memory;
  isSelected?: boolean;
  isSaving?: boolean;
  conversationTitle?: string;
  onSelect?: (id: string) => void;
  onUpdate: (id: string, patch: MemoryPatch) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const TYPE_LABEL: Record<MemoryType, string> = {
  architecture: "Architecture",
  decision: "Decision",
  task: "Task",
  preference: "Convention",
};

const TYPE_DOT_CLASS: Record<MemoryType, string> = {
  architecture: "bg-primary",
  decision: "bg-info",
  task: "bg-success",
  preference: "bg-warning",
};

function getConfidenceDisplay(confidence: number | null): {
  label: string;
  toneClass: string;
} {
  if (confidence === null) {
    return { label: "Not scored", toneClass: "text-text-muted" };
  }
  if (confidence >= 0.85) {
    return {
      label: `High (${confidence.toFixed(2)})`,
      toneClass: "text-success",
    };
  }
  if (confidence >= 0.6) {
    return {
      label: `Medium (${confidence.toFixed(2)})`,
      toneClass: "text-foreground-secondary",
    };
  }
  return {
    label: `Check this (${confidence.toFixed(2)})`,
    toneClass: "text-warning",
  };
}

export function MemoryItemCard({
  item,
  isSelected = false,
  isSaving = false,
  conversationTitle,
  onSelect,
  onUpdate,
  onDelete,
}: MemoryItemCardProps) {
  const [excerptOpen, setExcerptOpen] = React.useState(false);
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const [editContent, setEditContent] = React.useState(item.content);
  const [editKey, setEditKey] = React.useState(item.key ?? "");
  const [editRationale, setEditRationale] = React.useState(
    item.rationale ?? ""
  );
  const [editTaskStatus, setEditTaskStatus] = React.useState<TaskStatus>(
    item.task_status ?? "pending"
  );
  const [editError, setEditError] = React.useState<string | null>(null);

  const handleOpenEdit = () => {
    setEditContent(item.content);
    setEditKey(item.key ?? "");
    setEditRationale(item.rationale ?? "");
    setEditTaskStatus(item.task_status ?? "pending");
    setEditError(null);
    setEditOpen(true);
  };

  const confidenceInfo = getConfidenceDisplay(item.confidence);
  const isArchived = item.status === "archived";
  const isSuperseded = item.status === "superseded";

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editContent.trim()) {
      setEditError("Memory content cannot be empty.");
      return;
    }
    setEditError(null);
    await onUpdate(item.id, {
      content: editContent.trim(),
      key: item.type === "architecture" ? editKey.trim() || null : null,
      rationale:
        item.type === "decision" ? editRationale.trim() || null : item.rationale,
      task_status: item.type === "task" ? editTaskStatus : null,
    });
    setEditOpen(false);
  };

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col gap-2.5 rounded-[10px] border p-4 transition-colors duration-150",
        isSelected
          ? "border-primary bg-surface-secondary"
          : "border-border bg-surface",
        isArchived && "opacity-65"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <span
              aria-hidden="true"
              className={cn("size-2 rounded-full", TYPE_DOT_CLASS[item.type])}
            />
            {TYPE_LABEL[item.type]}
            {item.type === "architecture" && item.key ? ` (${item.key})` : ""}
          </span>

          {item.type === "task" && item.task_status ? (
            <span className="rounded border border-border bg-background px-1.5 py-0.5 text-foreground-secondary">
              {item.task_status}
            </span>
          ) : null}

          {isArchived ? (
            <span className="rounded border border-border-strong bg-background px-1.5 py-0.5 text-text-muted">
              Excluded
            </span>
          ) : isSuperseded ? (
            <span className="rounded border border-warning/40 bg-warning/10 px-1.5 py-0.5 text-warning">
              Replaced by a later decision
            </span>
          ) : null}
        </div>

        <Tooltip>
          <TooltipTrigger
            render={
              <span
                tabIndex={0}
                className={cn(
                  "cursor-default font-mono text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  confidenceInfo.toneClass
                )}
              />
            }
          >
            {confidenceInfo.label}
          </TooltipTrigger>
          <TooltipContent>Model-reported confidence</TooltipContent>
        </Tooltip>
      </div>

      <button
        type="button"
        onClick={() => onSelect?.(item.id)}
        className="min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <p className="text-sm font-medium leading-snug wrap-break-word text-foreground">
          {item.content}
        </p>
        {item.rationale ? (
          <p className="mt-1 text-xs leading-relaxed wrap-break-word text-foreground-secondary">
            Reason: {item.rationale}
          </p>
        ) : null}
      </button>

      {/* Source provenance */}
      <div className="flex flex-col gap-1.5 border-t border-border pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {item.source ? (
            <button
              type="button"
              onClick={() => setExcerptOpen((prev) => !prev)}
              aria-expanded={excerptOpen}
              className="inline-flex min-h-9 items-center gap-1 font-mono text-xs text-foreground-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-7"
            >
              <span>
                {conversationTitle ?? "Conversation"} · Message{" "}
                {item.source.message_index}
              </span>
              {excerptOpen ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </button>
          ) : (
            <span className="font-mono text-xs text-text-muted">
              Source unavailable
            </span>
          )}

          <div className="flex flex-wrap items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={handleOpenEdit}
              aria-label={`Edit memory: ${item.content}`}
              className="min-h-11 gap-1 px-2 text-xs sm:min-h-8"
            >
              <Pencil className="size-3.5" />
              <span>Edit</span>
            </Button>

            {isArchived ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={() => onUpdate(item.id, { status: "active" })}
                className="min-h-11 gap-1 px-2 text-xs text-primary sm:min-h-8"
              >
                <RotateCcw className="size-3.5" />
                <span>Restore</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={() => onUpdate(item.id, { status: "archived" })}
                className="min-h-11 gap-1 px-2 text-xs text-foreground-secondary sm:min-h-8"
              >
                <Archive className="size-3.5" />
                <span>Exclude</span>
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={() => setDeleteOpen(true)}
              aria-label={`Delete memory: ${item.content}`}
              className="min-h-11 gap-1 px-2 text-xs text-error hover:text-error sm:min-h-8"
            >
              <Trash2 className="size-3.5" />
              <span>Delete</span>
            </Button>
          </div>
        </div>

        {excerptOpen && item.source ? (
          <p className="rounded-md border border-border bg-background p-2.5 font-mono text-xs leading-relaxed wrap-break-word text-foreground-secondary">
            &ldquo;{item.source.excerpt}&rdquo;
          </p>
        ) : null}
      </div>

      {/* Edit Memory Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit {TYPE_LABEL[item.type]}</DialogTitle>
            <DialogDescription>
              Updates apply to the active project memory and re-project into
              future Capsule versions without altering saved snapshots.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveEdit} className="flex flex-col gap-3.5">
            {item.type === "architecture" ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`edit-key-${item.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  Component key
                </label>
                <Input
                  id={`edit-key-${item.id}`}
                  value={editKey}
                  onChange={(e) => setEditKey(e.target.value)}
                  placeholder="e.g. database, backend"
                />
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`edit-content-${item.id}`}
                className="text-xs font-medium text-foreground"
              >
                Content
              </label>
              <Textarea
                id={`edit-content-${item.id}`}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={3}
              />
            </div>

            {item.type === "decision" ? (
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor={`edit-rationale-${item.id}`}
                  className="text-xs font-medium text-foreground"
                >
                  Rationale
                </label>
                <Textarea
                  id={`edit-rationale-${item.id}`}
                  value={editRationale}
                  onChange={(e) => setEditRationale(e.target.value)}
                  rows={2}
                />
              </div>
            ) : null}

            {item.type === "task" ? (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-foreground">
                  Task status
                </span>
                <Select
                  value={editTaskStatus}
                  onValueChange={(val) => {
                    if (
                      val === "pending" ||
                      val === "in_progress" ||
                      val === "completed"
                    ) {
                      setEditTaskStatus(val);
                    }
                  }}
                >
                  <SelectTrigger aria-label="Task status" className="w-full">
                    <SelectValue>{editTaskStatus}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">pending</SelectItem>
                    <SelectItem value="in_progress">in_progress</SelectItem>
                    <SelectItem value="completed">completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            {editError ? (
              <p role="alert" className="text-sm text-error">
                {editError}
              </p>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditOpen(false)}
                className="min-h-11 sm:min-h-9"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="min-h-11 bg-primary text-primary-foreground hover:bg-primary-hover sm:min-h-9"
              >
                Save memory
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm Delete Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete memory?</DialogTitle>
            <DialogDescription>
              This permanently removes the memory from the active project.
              Previously saved Capsule versions remain immutable.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteOpen(false)}
              className="min-h-11 sm:min-h-9"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSaving}
              onClick={async () => {
                await onDelete(item.id);
                setDeleteOpen(false);
              }}
              className="min-h-11 sm:min-h-9"
            >
              Delete memory
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  );
}
