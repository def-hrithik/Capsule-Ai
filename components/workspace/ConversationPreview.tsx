"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ParsedPreview } from "@/lib/parser";
import type { SourceProvider } from "@/types/capsule";

export interface ConversationPreviewProps {
  title: string;
  provider: SourceProvider;
  preview: ParsedPreview;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConversationPreview({
  title,
  provider,
  preview,
  isSubmitting,
  onCancel,
  onConfirm,
}: ConversationPreviewProps) {
  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-[12px] border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">
            Import preview
          </h3>
          <p className="truncate font-mono text-xs text-foreground-secondary">
            {title || "Untitled conversation"} · {provider} ·{" "}
            {preview.detectedFormat}
          </p>
        </div>
        <span className="font-mono text-xs text-foreground-secondary">
          {preview.messages.length} messages · ~
          {preview.estimatedTokens.toLocaleString()} est. tokens
        </span>
      </div>

      {/* Best-effort secret redaction notice */}
      <div
        role="status"
        className="flex items-start gap-2.5 rounded-[10px] border border-border bg-surface-secondary p-3.5 text-sm"
      >
        {preview.redactionCount > 0 ? (
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" />
        ) : (
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
        )}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-foreground">
            {preview.redactionCount > 0
              ? `${preview.redactionCount} potential secret${preview.redactionCount === 1 ? "" : "s"} detected and redacted.`
              : "No common secret patterns detected."}
          </p>
          <p className="mt-0.5 text-xs text-foreground-secondary">
            Browser redaction is best-effort before mock/API storage (replaces
            keys, JWTs, PEM blocks, and URL passwords with{" "}
            <code className="font-mono">[REDACTED:&lt;kind&gt;]</code>).
          </p>
        </div>
      </div>

      {preview.warnings.length > 0 ? (
        <ul className="space-y-1 rounded-[10px] border border-warning/40 bg-warning/5 p-3 text-xs text-foreground">
          {preview.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : null}

      <div className="flex max-h-64 flex-col gap-2 overflow-auto rounded-[10px] border border-border bg-background p-3">
        {preview.messages.slice(0, 8).map((msg, idx) => (
          <div
            key={`${idx}-${msg.role}`}
            className="rounded-md border border-border bg-surface p-2.5"
          >
            <span className="font-mono text-xs font-medium text-primary">
              #{idx} · {msg.role}
            </span>
            <p className="mt-1 line-clamp-3 text-xs leading-relaxed whitespace-pre-wrap text-foreground-secondary">
              {msg.content}
            </p>
          </div>
        ))}
        {preview.messages.length > 8 ? (
          <p className="text-center font-mono text-xs text-text-muted">
            +{preview.messages.length - 8} more messages in import
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
          className="min-h-11 rounded-[10px] sm:min-h-9"
        >
          Back to edit
        </Button>
        <Button
          type="button"
          disabled={isSubmitting}
          onClick={onConfirm}
          className="min-h-11 rounded-[10px] bg-primary px-5 text-primary-foreground hover:bg-primary-hover sm:min-h-9"
        >
          {isSubmitting ? "Importing..." : "Confirm & Add conversation"}
        </Button>
      </div>
    </div>
  );
}
