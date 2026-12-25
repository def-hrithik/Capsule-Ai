"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { CopyButton } from "@/components/shared/CopyButton";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { VersionBadge } from "@/components/shared/VersionBadge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { capsuleToMarkdown } from "@/lib/capsuleMarkdown";
import type { ContextCapsule } from "@/types/capsule";

export interface CapsuleCodeViewerProps {
  capsule: ContextCapsule | null;
  version?: number;
  status?: "ready" | "loading" | "error";
  errorMessage?: string;
  onRetry?: () => void;
  maxHeightClassName?: string;
  className?: string;
}

export function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function CapsuleCodeViewer({
  capsule,
  version,
  status = "ready",
  errorMessage,
  onRetry,
  maxHeightClassName = "max-h-[26rem]",
  className,
}: CapsuleCodeViewerProps) {
  const [format, setFormat] = React.useState<"markdown" | "json">("markdown");

  const jsonText = React.useMemo(
    () => (capsule ? JSON.stringify(capsule, null, 2) : ""),
    [capsule]
  );

  const markdownText = React.useMemo(
    () => (capsule ? capsuleToMarkdown(capsule) : ""),
    [capsule]
  );

  if (status === "loading") {
    return (
      <div className={cn("flex flex-col gap-2.5 p-4", className)}>
        <div className="h-5 w-40 animate-pulse rounded-md bg-surface-secondary" />
        <div className="h-48 w-full animate-pulse rounded-md bg-surface-secondary" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <ErrorState
        message={errorMessage ?? "Failed to load capsule preview."}
        onRetry={onRetry}
        className={className}
      />
    );
  }

  if (!capsule) {
    return (
      <EmptyState
        title="No capsule yet"
        description="Extract a conversation and save a version to inspect JSON and Markdown."
        className={className}
      />
    );
  }

  const activeText = format === "json" ? jsonText : markdownText;
  const versionSuffix = version !== undefined ? `-v${version}` : "";

  const handleDownload = () => {
    if (format === "json") {
      downloadTextFile(
        `capsule${versionSuffix}.json`,
        jsonText,
        "application/json"
      );
      toast.success(`Downloaded capsule${versionSuffix}.json`);
    } else {
      downloadTextFile(
        `capsule${versionSuffix}.md`,
        markdownText,
        "text/markdown"
      );
      toast.success(`Downloaded capsule${versionSuffix}.md`);
    }
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <Tabs
        value={format}
        onValueChange={(value) => {
          if (value === "markdown" || value === "json") {
            setFormat(value);
          }
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <TabsList className="h-10 rounded-[10px] border border-border bg-surface-secondary p-1 sm:h-9">
              <TabsTrigger
                value="markdown"
                className="rounded-[7px] px-2.5 text-xs font-medium"
              >
                Markdown
              </TabsTrigger>
              <TabsTrigger
                value="json"
                className="rounded-[7px] px-2.5 text-xs font-medium"
              >
                JSON
              </TabsTrigger>
            </TabsList>
            {version !== undefined ? <VersionBadge version={version} /> : null}
          </div>

          <div className="flex items-center gap-1.5">
            <CopyButton
              value={activeText}
              label={format === "json" ? "Copy JSON" : "Copy MD"}
              copiedToast={`Copied ${format.toUpperCase()}`}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDownload}
              className="min-h-11 gap-1.5 rounded-[10px] border-border-strong bg-surface px-3 text-sm sm:min-h-9"
            >
              <Download className="size-3.5" />
              <span>{format === "json" ? ".json" : ".md"}</span>
            </Button>
          </div>
        </div>

        <TabsContent value="markdown" className="mt-2">
          <div
            tabIndex={0}
            aria-label="Capsule Markdown preview"
            className={cn(
              "min-w-0 overflow-auto rounded-[10px] border border-border bg-background p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap wrap-break-word text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              maxHeightClassName
            )}
          >
            {markdownText}
          </div>
        </TabsContent>

        <TabsContent value="json" className="mt-2">
          <div
            tabIndex={0}
            aria-label="Capsule JSON preview"
            className={cn(
              "min-w-0 overflow-auto rounded-[10px] border border-border bg-background p-4 font-mono text-xs leading-relaxed whitespace-pre text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              maxHeightClassName
            )}
          >
            {jsonText}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
