"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { Check, Copy, Download } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { HOW_IT_WORKS_CONTENT } from "@/content/landing-page";
import { MOTION_DURATION, MOTION_EASE, MOTION_STAGGER } from "@/lib/motion";

export interface PipelinePanelsProps {
  stageIndex: number;
  selectedMemoryId: string | null;
  onSelectMemory: (id: string) => void;
  shouldReduceMotion: boolean;
}

export function PipelineConversationPanel({
  stageIndex,
  selectedMemoryId,
  shouldReduceMotion,
}: Omit<PipelinePanelsProps, "onSelectMemory">) {
  const isExtract = stageIndex >= 1;
  const isOrganize = stageIndex >= 2;

  const visibleMessages = isOrganize
    ? HOW_IT_WORKS_CONTENT.messages.filter((msg) => msg.category !== "noise")
    : HOW_IT_WORKS_CONTENT.messages;

  const omittedCount = HOW_IT_WORKS_CONTENT.messages.filter(
    (msg) => msg.category === "noise"
  ).length;

  return (
    <div className="flex min-w-0 flex-col rounded-[12px] border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-5 py-3">
        <span className="text-[15px] font-semibold text-foreground">
          Conversation (Example)
        </span>
        <span className="font-mono text-[13px] text-text-muted">
          {isOrganize
            ? `${visibleMessages.length} kept · ${omittedCount} omitted`
            : isExtract
              ? "Scanning 7 messages"
              : "7 raw messages"}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 p-4 sm:p-5">
        {isOrganize ? (
          <div className="rounded-md border border-dashed border-border-strong bg-surface-secondary px-3.5 py-2 font-mono text-[13px] text-text-muted">
            {omittedCount} filler / superseded turns condensed
          </div>
        ) : null}

        <AnimatePresence initial={false} mode="popLayout">
          {visibleMessages.map((msg, idx) => {
            const isNoise = msg.category === "noise";
            const isHighlighted =
              stageIndex >= 2 &&
              selectedMemoryId !== null &&
              msg.memoryId === selectedMemoryId;

            return (
              <m.article
                key={msg.id}
                layout={!shouldReduceMotion}
                initial={
                  shouldReduceMotion ? false : { opacity: 0, y: 8 }
                }
                animate={{
                  opacity: isExtract && isNoise ? 0.45 : 1,
                  y: 0,
                }}
                exit={
                  shouldReduceMotion ? undefined : { opacity: 0, y: -6 }
                }
                transition={{
                  duration: shouldReduceMotion ? 0 : MOTION_DURATION.base,
                  delay:
                    stageIndex === 0 && !shouldReduceMotion
                      ? idx * 0.04
                      : 0,
                  ease: MOTION_EASE,
                }}
                className={cn(
                  "min-w-0 rounded-[10px] border p-3.5 transition-colors duration-150",
                  isHighlighted
                    ? "border-primary bg-surface-secondary"
                    : isExtract && !isNoise
                      ? "border-border-strong bg-background"
                      : "border-border bg-background"
                )}
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2 font-mono text-[13px]">
                  <span className="font-medium text-foreground">
                    msg #{msg.index} · {msg.role}
                  </span>
                  {isExtract ? (
                    <span
                      className={cn(
                        isNoise ? "text-text-muted" : "text-primary"
                      )}
                    >
                      {msg.categoryLabel}
                    </span>
                  ) : null}
                </div>
                <p className="text-sm leading-relaxed text-foreground-secondary sm:text-[15px]">
                  {msg.content}
                </p>
              </m.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function PipelineCapsulePanel({
  stageIndex,
  selectedMemoryId,
  onSelectMemory,
  shouldReduceMotion,
}: PipelinePanelsProps) {
  const [viewMode, setViewMode] = React.useState<"structured" | "json">(
    "structured"
  );
  const [copied, setCopied] = React.useState(false);

  const jsonString = React.useMemo(
    () => JSON.stringify(HOW_IT_WORKS_CONTENT.capsuleJsonExample, null, 2),
    []
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "capsule-example-v2.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const extractedItems = HOW_IT_WORKS_CONTENT.messages.filter(
    (mItem) => mItem.category !== "noise"
  );

  return (
    <div className="flex min-w-0 flex-col rounded-[12px] border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-5 py-3">
        <span className="text-[15px] font-semibold text-foreground">
          {stageIndex === 0
            ? "Ingest Buffer"
            : stageIndex === 1
              ? "Extracted Candidates"
              : stageIndex === 2
                ? "Organized Memory (v2)"
                : "Portable Capsule (v2 Ready)"}
        </span>
        <span
          className={cn(
            "font-mono text-[13px]",
            stageIndex === 3 ? "text-success" : "text-text-muted"
          )}
        >
          {stageIndex === 3 ? "Ready to transfer" : "Example"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <AnimatePresence mode="wait">
          {stageIndex === 0 ? (
            <m.div
              key="stage-ingest"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
              className="flex flex-col gap-3 rounded-[10px] border border-border bg-background p-4 font-mono text-[13px]"
            >
              <p className="font-medium text-foreground">
                Ingest summary (example)
              </p>
              <ul className="space-y-1.5 text-foreground-secondary">
                <li>source_format: &quot;paste&quot;</li>
                <li>messages_parsed: 7</li>
                <li>redaction: client + server secret check</li>
                <li>status: queued for extraction</li>
              </ul>
            </m.div>
          ) : stageIndex === 1 ? (
            <m.div
              key="stage-extract"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
              className="flex flex-col gap-2.5"
            >
              {extractedItems.map((item, idx) => (
                <m.div
                  key={item.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: MOTION_DURATION.base,
                    delay: shouldReduceMotion ? 0 : idx * MOTION_STAGGER.list,
                    ease: MOTION_EASE,
                  }}
                  className="rounded-[10px] border border-border bg-background p-3.5"
                >
                  <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[13px]">
                    <span className="text-primary">{item.categoryLabel}</span>
                    <span className="text-text-muted">msg #{item.index}</span>
                  </div>
                  <p className="text-sm text-foreground">{item.content}</p>
                </m.div>
              ))}
            </m.div>
          ) : stageIndex === 2 || viewMode === "structured" ? (
            <m.div
              key={`stage-structured-${stageIndex}`}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{
                duration: shouldReduceMotion ? 0 : MOTION_DURATION.pipeline * 0.7,
                ease: MOTION_EASE,
              }}
              className="flex flex-col gap-3"
            >
              {stageIndex === 3 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant={
                        viewMode === "structured" ? "default" : "outline"
                      }
                      onClick={() => setViewMode("structured")}
                      className="min-h-11 rounded-[8px] px-3.5 text-sm sm:min-h-9"
                    >
                      Structured
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={viewMode === "json" ? "default" : "outline"}
                      onClick={() => setViewMode("json")}
                      className="min-h-11 rounded-[8px] px-3.5 text-sm sm:min-h-9"
                    >
                      JSON
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleCopyJson}
                      className="min-h-11 gap-1.5 rounded-[8px] px-3 text-sm sm:min-h-9"
                    >
                      {copied ? (
                        <Check className="size-3.5 text-success" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                      <span>{copied ? "Copied" : "Copy JSON"}</span>
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleDownloadJson}
                      className="min-h-11 gap-1.5 rounded-[8px] px-3 text-sm sm:min-h-9"
                    >
                      <Download className="size-3.5" />
                      <span>Export .json</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="font-mono text-[13px] text-text-muted">
                  capsule_version: 1.0 · Click an item to highlight provenance
                </p>
              )}

              {HOW_IT_WORKS_CONTENT.memoryGroups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-[10px] border border-border bg-background p-3.5"
                >
                  <h4 className="mb-2 font-mono text-[13px] font-medium uppercase tracking-wider text-primary">
                    {group.title}
                  </h4>
                  <div className="flex flex-col gap-1.5">
                    {group.items.map((item) => {
                      const isSelected = selectedMemoryId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onSelectMemory(item.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            "flex w-full items-start justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                              ? "border-primary bg-surface-secondary"
                              : "border-border bg-surface hover:border-border-strong"
                          )}
                        >
                          <span className="font-medium text-foreground">
                            {item.text}
                          </span>
                          <span className="shrink-0 font-mono text-[13px] text-text-muted">
                            msg #{item.sourceMessageIndex}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </m.div>
          ) : (
            <m.div
              key="stage-json"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
              className="flex flex-col gap-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setViewMode("structured")}
                    className="min-h-11 rounded-[8px] px-3.5 text-sm sm:min-h-9"
                  >
                    Structured
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="default"
                    onClick={() => setViewMode("json")}
                    className="min-h-11 rounded-[8px] px-3.5 text-sm sm:min-h-9"
                  >
                    JSON
                  </Button>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleCopyJson}
                    className="min-h-11 gap-1.5 rounded-[8px] px-3 text-sm sm:min-h-9"
                  >
                    {copied ? (
                      <Check className="size-3.5 text-success" />
                    ) : (
                      <Copy className="size-3.5" />
                    )}
                    <span>{copied ? "Copied" : "Copy JSON"}</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleDownloadJson}
                    className="min-h-11 gap-1.5 rounded-[8px] px-3 text-sm sm:min-h-9"
                  >
                    <Download className="size-3.5" />
                    <span>Export .json</span>
                  </Button>
                </div>
              </div>
              <pre
                tabIndex={0}
                aria-label="Capsule JSON example"
                className="max-h-96 overflow-auto rounded-[10px] border border-border bg-background p-4 font-mono text-[13px] leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <code>{jsonString}</code>
              </pre>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
