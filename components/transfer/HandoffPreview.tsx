"use client";

import { Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { downloadTextFile } from "@/components/shared/CapsuleCodeViewer";
import { CopyButton } from "@/components/shared/CopyButton";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import type { CapsuleVersion } from "@/types/capsule";

export interface HandoffPreviewProps {
  handoffPrompt: string;
  capsuleVersion: CapsuleVersion;
  isStale: boolean;
  error: string | null;
  onRetry: () => void;
}

export function HandoffPreview({
  handoffPrompt,
  capsuleVersion,
  isStale,
  error,
  onRetry,
}: HandoffPreviewProps) {
  const versionTag = `v${capsuleVersion.version}`;

  const handleDownloadMarkdown = () => {
    downloadTextFile(
      `capsule-handoff-${versionTag}.md`,
      handoffPrompt,
      "text/markdown"
    );
    toast.success(`Downloaded capsule-handoff-${versionTag}.md`);
  };

  const handleDownloadJson = () => {
    downloadTextFile(
      `capsule-${versionTag}.json`,
      JSON.stringify(capsuleVersion.payload_json, null, 2),
      "application/json"
    );
    toast.success(`Downloaded capsule-${versionTag}.json`);
  };

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-[12px] border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Handoff preview
          </h2>
          {isStale ? (
            <span className="font-mono text-xs text-warning">
              Regenerating...
            </span>
          ) : (
            <span className="font-mono text-xs text-success">Dry-run ready</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <CopyButton
            value={handoffPrompt}
            label="Copy handoff"
            copiedToast="Copied handoff prompt"
            disabled={isStale || !handoffPrompt}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isStale || !handoffPrompt}
            onClick={handleDownloadMarkdown}
            className="min-h-11 gap-1.5 rounded-[10px] border-border-strong bg-surface px-3 text-sm sm:min-h-9"
          >
            <Download className="size-3.5" />
            <span>Download .md</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isStale}
            onClick={handleDownloadJson}
            className="min-h-11 gap-1.5 rounded-[10px] border-border-strong bg-surface px-3 text-sm sm:min-h-9"
          >
            <Download className="size-3.5" />
            <span>Download .json</span>
          </Button>
        </div>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={onRetry} />
      ) : (
        <div
          tabIndex={0}
          aria-label="Generated handoff prompt"
          className={cn(
            "max-h-112 min-w-0 overflow-auto rounded-[10px] border bg-background p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap wrap-break-word text-foreground transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isStale ? "border-warning/50 bg-surface-secondary" : "border-border"
          )}
        >
          {handoffPrompt || "Generating handoff preview..."}
        </div>
      )}
    </div>
  );
}
