"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { AnimatePresence, useInView, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Minimize2, RotateCcw } from "lucide-react";
import { cn } from "cn";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DEMO_CONTENT } from "@/content/landing-page";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
} from "@/lib/motion";

export function ProductDemo() {
  const [phase, setPhase] = React.useState<"raw" | "compressed">("raw");
  const [mobileTab, setMobileTab] = React.useState<"before" | "after">("before");
  const [selectedMemoryId, setSelectedMemoryId] = React.useState<string | null>(
    null
  );
  const hasAutoPlayedRef = React.useRef(false);
  const userInteractedRef = React.useRef(false);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();

  React.useEffect(() => {
    if (
      !isInView ||
      hasAutoPlayedRef.current ||
      userInteractedRef.current ||
      shouldReduceMotion ||
      window.innerWidth < 1024
    ) {
      return;
    }

    hasAutoPlayedRef.current = true;
    const timer = window.setTimeout(() => {
      if (!userInteractedRef.current) {
        setPhase("compressed");
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [isInView, shouldReduceMotion]);

  const handleCompress = () => {
    userInteractedRef.current = true;
    setPhase("compressed");
    setMobileTab("after");
  };

  const handleReplay = () => {
    userInteractedRef.current = true;
    setSelectedMemoryId(null);
    setPhase("raw");
    setMobileTab("before");
  };

  const handleSelectMemory = (memoryId: string) => {
    setSelectedMemoryId((current) => (current === memoryId ? null : memoryId));
  };

  const isCompressed = phase === "compressed";

  const visibleMessages = isCompressed
    ? DEMO_CONTENT.messages.filter((msg) => msg.status === "kept")
    : DEMO_CONTENT.messages;

  const condensedCount = DEMO_CONTENT.messages.filter(
    (msg) => msg.status !== "kept"
  ).length;

  const renderConversationPanel = (condensed: boolean) => (
    <div className="flex min-w-0 flex-col rounded-[12px] border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-5 py-3.5">
        <div>
          <h3 className="text-[15px] font-semibold text-foreground">
            {DEMO_CONTENT.conversationHeader.title}
          </h3>
          <p className="font-mono text-[13px] text-text-muted">
            {DEMO_CONTENT.conversationHeader.subtitle}
          </p>
        </div>
        <span className="font-mono text-[13px] text-foreground-secondary">
          {condensed
            ? DEMO_CONTENT.conversationHeader.afterMeta
            : DEMO_CONTENT.conversationHeader.beforeMeta}
        </span>
      </div>

      <div className="flex flex-col gap-2.5 p-4 sm:p-5">
        {condensed ? (
          <div className="rounded-md border border-dashed border-border-strong bg-surface-secondary px-3.5 py-2.5 font-mono text-[13px] text-text-muted">
            {condensedCount} filler &amp; superseded turns condensed (greetings,
            abandoned MongoDB discussion, boilerplate).
          </div>
        ) : null}

        <AnimatePresence initial={false} mode="popLayout">
          {(condensed ? visibleMessages : DEMO_CONTENT.messages).map((msg) => {
            const isHighlighted =
              condensed &&
              selectedMemoryId !== null &&
              msg.linkedMemoryId === selectedMemoryId;

            return (
              <m.article
                key={msg.id}
                layout={!shouldReduceMotion}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : MOTION_DURATION.base,
                  ease: MOTION_EASE,
                }}
                className={cn(
                  "rounded-[10px] border p-3.5 transition-colors duration-150",
                  isHighlighted
                    ? "border-primary bg-surface-secondary"
                    : msg.status !== "kept"
                      ? "border-border bg-background text-foreground-secondary"
                      : "border-border bg-background"
                )}
              >
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[13px]">
                  <span className="font-medium text-foreground">
                    msg #{msg.index} · {msg.role}
                  </span>
                  {msg.tag ? (
                    <span
                      className={cn(
                        msg.status === "kept"
                          ? "text-primary"
                          : "text-text-muted"
                      )}
                    >
                      {msg.tag}
                    </span>
                  ) : null}
                </div>
                <p className="text-[15px] leading-relaxed text-foreground-secondary">
                  {msg.content}
                </p>
              </m.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );

  const renderCapsulePanel = (revealed: boolean) => (
    <div className="flex min-w-0 flex-col rounded-[12px] border border-border bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-secondary px-5 py-3.5">
        <div>
          <h3 className="text-[15px] font-semibold text-foreground">
            {DEMO_CONTENT.capsuleHeader.title}
          </h3>
          <p className="font-mono text-[13px] text-text-muted">
            {DEMO_CONTENT.capsuleHeader.subtitle}
          </p>
        </div>
        <span
          className={cn(
            "font-mono text-[13px]",
            revealed ? "text-success" : "text-text-muted"
          )}
        >
          {revealed ? "4 memory groups ready" : "Waiting to extract"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <AnimatePresence mode="wait">
          {!revealed ? (
            <m.div
              key="waiting"
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: MOTION_DURATION.fast }}
              className="flex min-h-80 flex-col items-center justify-center gap-4 rounded-[10px] border border-dashed border-border-strong bg-background p-6 text-center"
            >
              <p className="max-w-sm text-[15px] text-foreground-secondary">
                {DEMO_CONTENT.capsuleHeader.waitingText}
              </p>
              <Button
                type="button"
                onClick={handleCompress}
                className="min-h-11 gap-2 rounded-[10px] bg-primary px-5 text-[15px] font-medium text-primary-foreground hover:bg-primary-hover"
              >
                <Minimize2 className="size-4" />
                <span>Compress context</span>
              </Button>
            </m.div>
          ) : (
            <m.div
              key="extracted"
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{
                duration: shouldReduceMotion ? 0 : MOTION_DURATION.demo * 0.65,
                ease: MOTION_EASE,
              }}
              className="flex flex-col gap-4"
            >
              <p className="font-mono text-[13px] text-text-muted">
                Select any extracted item to highlight its source message.
              </p>
              {DEMO_CONTENT.memoryGroups.map((group, groupIndex) => (
                <m.div
                  key={group.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : MOTION_DURATION.base,
                    delay: shouldReduceMotion
                      ? 0
                      : groupIndex * MOTION_STAGGER.list,
                    ease: MOTION_EASE,
                  }}
                  className="rounded-[10px] border border-border bg-background p-4"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <h4 className="font-mono text-[13px] font-medium uppercase tracking-wider text-primary">
                      {group.title}
                    </h4>
                    <span className="font-mono text-[13px] text-text-muted">
                      {group.items.length}{" "}
                      {group.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {group.items.map((item) => {
                      const isSelected = selectedMemoryId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectMemory(item.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            "flex w-full flex-col gap-1 rounded-md border px-3.5 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isSelected
                              ? "border-primary bg-surface-secondary"
                              : "border-border bg-surface hover:border-border-strong"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-[15px] font-medium text-foreground">
                              {item.text}
                            </span>
                            <span className="shrink-0 font-mono text-[13px] text-text-muted">
                              msg #{item.sourceMessageIndex}
                            </span>
                          </div>
                          {item.detail ? (
                            <span className="text-sm text-foreground-secondary">
                              {item.detail}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </m.div>
              ))}
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  return (
    <Section id="demo" variant="surface" aria-labelledby="demo-heading">
      <div ref={containerRef} className="flex flex-col gap-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={DEMO_CONTENT.eyebrow}
            title={DEMO_CONTENT.title}
            description={DEMO_CONTENT.description}
            headingId="demo-heading"
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={handleCompress}
              disabled={isCompressed}
              className="min-h-11 gap-2 rounded-[10px] bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.985] disabled:opacity-60"
            >
              {isCompressed ? (
                <>
                  <Check className="size-4" />
                  <span>Context compressed</span>
                </>
              ) : (
                <>
                  <ArrowRight className="size-4" />
                  <span>Compress context</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleReplay}
              disabled={!isCompressed}
              className="min-h-11 gap-2 rounded-[10px] border-border-strong bg-surface px-4 text-[15px] font-medium text-foreground hover:bg-surface-secondary disabled:opacity-45"
            >
              <RotateCcw className="size-4" />
              <span>Replay</span>
            </Button>
          </div>
        </div>

        <p className="font-mono text-[13px] text-text-muted">
          {DEMO_CONTENT.simulationNote}
        </p>

        {/* Desktop: side-by-side connected panels */}
        <div className="hidden gap-6 lg:grid lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-6">
            {renderConversationPanel(isCompressed)}
          </div>
          <div className="min-w-0 lg:col-span-6">
            {renderCapsulePanel(isCompressed)}
          </div>
        </div>

        {/* Mobile / Tablet: Before & After accessible tabs */}
        <div className="lg:hidden">
          <Tabs
            value={mobileTab}
            onValueChange={(value) => {
              if (value === "before" || value === "after") {
                userInteractedRef.current = true;
                setMobileTab(value);
                if (value === "after" && !isCompressed) {
                  setPhase("compressed");
                }
              }
            }}
          >
            <TabsList className="mb-4 grid h-11 w-full grid-cols-2 rounded-[10px] border border-border bg-surface p-1">
              <TabsTrigger
                value="before"
                className="min-h-9 rounded-[8px] text-sm font-medium"
              >
                Before (Raw chat)
              </TabsTrigger>
              <TabsTrigger
                value="after"
                className="min-h-9 rounded-[8px] text-sm font-medium"
              >
                After (Capsule)
              </TabsTrigger>
            </TabsList>

            <TabsContent value="before">
              {renderConversationPanel(false)}
            </TabsContent>
            <TabsContent value="after">
              {renderCapsulePanel(true)}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Section>
  );
}
