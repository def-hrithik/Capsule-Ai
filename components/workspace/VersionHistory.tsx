"use client";

import { cn } from "cn";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { VersionSummary } from "@/types/capsule";

export interface VersionHistoryProps {
  versions: readonly VersionSummary[];
  selectedVersionNumber: number | null;
  latestVersionNumber: number;
  onSelectVersion: (versionNumber: number) => void;
}

export function VersionHistory({
  versions,
  selectedVersionNumber,
  latestVersionNumber,
  onSelectVersion,
}: VersionHistoryProps) {
  if (versions.length === 0) {
    return (
      <p className="rounded-[10px] border border-dashed border-border-strong p-3 text-xs text-text-muted">
        No saved versions yet. Save v1 to create an immutable snapshot.
      </p>
    );
  }

  return (
    <ScrollArea className="max-h-48 pr-1">
      <ul className="flex flex-col gap-1.5" role="list">
        {versions.map((ver) => {
          const isSelected = ver.version === selectedVersionNumber;
          const isOlder = ver.version < latestVersionNumber;
          return (
            <li key={ver.id}>
              <button
                type="button"
                onClick={() => onSelectVersion(ver.version)}
                aria-current={isSelected ? "true" : undefined}
                className={cn(
                  "flex min-h-11 w-full flex-col gap-1 rounded-[10px] border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isSelected
                    ? "border-primary bg-surface-secondary"
                    : "border-border bg-background hover:border-border-strong"
                )}
              >
                <div className="flex w-full items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-semibold text-foreground">
                    v{ver.version}
                    {isOlder ? " (read-only)" : " (latest)"}
                  </span>
                  <span className="tabular-nums text-text-muted">
                    {ver.token_count} est. tokens
                    {ver.compression_ratio > 1
                      ? ` · ${ver.compression_ratio}x`
                      : ""}
                  </span>
                </div>
                <p className="line-clamp-1 text-xs text-foreground-secondary">
                  {ver.workflow_intent || "No workflow intent"}
                </p>
                <span className="font-mono text-xs text-text-muted">
                  {new Date(ver.created_at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </ScrollArea>
  );
}
