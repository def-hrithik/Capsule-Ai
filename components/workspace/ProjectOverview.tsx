"use client";

import Link from "next/link";
import { ArrowRight, FileText, Plus, Sparkles } from "lucide-react";
import { cn } from "cn";
import { EmptyState } from "@/components/shared/EmptyState";
import { VersionBadge } from "@/components/shared/VersionBadge";
import { Button, buttonVariants } from "@/components/ui/button";
import type {
  ActivityEntry,
  Capsule,
  Conversation,
  ProjectWithCounts,
} from "@/types/capsule";

export interface ProjectOverviewProps {
  project: ProjectWithCounts;
  conversations: readonly Conversation[];
  latestCapsule: Capsule | null;
  activities: readonly ActivityEntry[];
  onAddConversation: () => void;
  onOpenReview: () => void;
  onExtractConversation: (conversationId: string) => void;
}

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProjectOverview({
  project,
  conversations,
  latestCapsule,
  activities,
  onAddConversation,
  onOpenReview,
  onExtractConversation,
}: ProjectOverviewProps) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {/* Project summary card */}
      <div className="flex flex-col gap-4 rounded-[12px] border border-border bg-surface p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                {project.name}
              </h1>
              {latestCapsule && latestCapsule.latest_version > 0 ? (
                <VersionBadge version={latestCapsule.latest_version} />
              ) : (
                <span className="font-mono text-xs text-text-muted">
                  No version saved
                </span>
              )}
            </div>
            {project.description ? (
              <p className="text-sm text-foreground-secondary">
                {project.description}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              onClick={onAddConversation}
              className="min-h-11 gap-1.5 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:min-h-9"
            >
              <Plus className="size-4" />
              <span>Add conversation</span>
            </Button>
            {latestCapsule && latestCapsule.latest_version > 0 ? (
              <Link
                href={`/transfer?capsule=${latestCapsule.id}&v=${latestCapsule.latest_version}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "min-h-11 gap-1.5 rounded-[10px] border-border-strong bg-background px-3.5 text-sm sm:min-h-9"
                )}
              >
                <span>Transfer v{latestCapsule.latest_version}</span>
                <ArrowRight className="size-3.5" />
              </Link>
            ) : null}
          </div>
        </div>

        <div className="rounded-[10px] border border-border bg-background p-3.5">
          <span className="font-mono text-xs uppercase tracking-wider text-text-muted">
            Goal
          </span>
          <p className="mt-1 text-sm text-foreground">
            {project.goal || "No project goal defined yet. Add one in Review."}
          </p>
        </div>

        <div className="grid grid-cols-3 divide-x divide-border rounded-[10px] border border-border bg-surface-secondary text-center">
          <div className="p-3">
            <p className="font-mono text-base font-semibold tabular-nums text-foreground">
              {project.counts.conversations}
            </p>
            <p className="text-xs text-foreground-secondary">Conversations</p>
          </div>
          <div className="p-3">
            <button
              type="button"
              onClick={onOpenReview}
              className="w-full rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="font-mono text-base font-semibold tabular-nums text-foreground">
                {project.counts.memories}
              </p>
              <p className="text-xs text-primary">Active memories</p>
            </button>
          </div>
          <div className="p-3">
            <p className="font-mono text-base font-semibold tabular-nums text-foreground">
              {latestCapsule ? `v${latestCapsule.latest_version}` : "—"}
            </p>
            <p className="text-xs text-foreground-secondary">Latest Capsule</p>
          </div>
        </div>
      </div>

      {/* Recent Conversations */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Recent conversations
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onAddConversation}
            className="min-h-11 text-xs text-primary sm:min-h-8"
          >
            Import new
          </Button>
        </div>

        {conversations.length === 0 ? (
          <EmptyState
            title="No conversations imported yet"
            description="Paste an AI thread or upload a ChatGPT JSON export to extract project memories."
            action={
              <Button
                type="button"
                onClick={onAddConversation}
                className="min-h-11 rounded-[10px] bg-primary text-primary-foreground hover:bg-primary-hover sm:min-h-9"
              >
                Add conversation
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-surface">
            {conversations.map((conv) => (
              <li
                key={conv.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <FileText className="mt-0.5 size-4 shrink-0 text-text-muted" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {conv.title}
                    </p>
                    <p className="font-mono text-xs text-foreground-secondary">
                      {conv.source_provider} · {conv.message_count} messages ·{" "}
                      {conv.token_count.toLocaleString()} est. tokens ·{" "}
                      {conv.redaction_count} redactions
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onExtractConversation(conv.id)}
                  className="min-h-11 shrink-0 gap-1.5 rounded-[10px] border-border-strong bg-background px-3 text-xs sm:min-h-8"
                >
                  <Sparkles className="size-3.5 text-primary" />
                  <span>Re-extract</span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Recent Activity */}
      <div className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-foreground">
          Recent activity
        </h2>
        {activities.length === 0 ? (
          <p className="rounded-[12px] border border-border bg-surface p-4 text-sm text-foreground-secondary">
            No activity recorded in this project yet.
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-surface">
            {activities.slice(0, 8).map((entry) => (
              <li
                key={entry.id}
                className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-center sm:gap-4"
              >
                <span className="text-sm text-foreground">
                  {entry.description}
                </span>
                <span className="shrink-0 font-mono text-xs text-text-muted">
                  {formatTime(entry.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
