"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { useReducedMotion } from "motion/react";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { cn } from "cn";
import { Reveal } from "@/components/motion/Reveal";
import {
  PipelineCapsulePanel,
  PipelineConversationPanel,
} from "@/components/sections/PipelinePanels";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { HOW_IT_WORKS_CONTENT } from "@/content/landing-page";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";

const TOTAL_STAGES = HOW_IT_WORKS_CONTENT.stages.length;

export function HowItWorks() {
  const [stageIndex, setStageIndex] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [selectedMemoryId, setSelectedMemoryId] = React.useState<string | null>(
    null
  );
  const [mobileTab, setMobileTab] = React.useState<"before" | "after">("before");
  const shouldReduceMotion = useReducedMotion() ?? false;

  React.useEffect(() => {
    if (!isPlaying || shouldReduceMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setStageIndex((prev) => {
        if (prev >= TOTAL_STAGES - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);

    return () => window.clearInterval(timer);
  }, [isPlaying, shouldReduceMotion]);

  const activeStage =
    HOW_IT_WORKS_CONTENT.stages[stageIndex] ?? HOW_IT_WORKS_CONTENT.stages[0];

  const handleRunOrPause = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (stageIndex >= TOTAL_STAGES - 1) {
      setSelectedMemoryId(null);
      setStageIndex(0);
    }
    if (!shouldReduceMotion) {
      setIsPlaying(true);
    } else {
      setStageIndex((prev) => Math.min(prev + 1, TOTAL_STAGES - 1));
    }
  };

  const handleReplay = () => {
    setSelectedMemoryId(null);
    setStageIndex(0);
    setMobileTab("before");
    setIsPlaying(!shouldReduceMotion);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setStageIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStageIndex((prev) => {
      const next = Math.min(TOTAL_STAGES - 1, prev + 1);
      if (next >= 2) {
        setMobileTab("after");
      }
      return next;
    });
  };

  const handleSelectStage = (index: number) => {
    setIsPlaying(false);
    setStageIndex(index);
    setMobileTab(index >= 2 ? "after" : "before");
  };

  const handleSelectMemory = (id: string) => {
    setSelectedMemoryId((current) => (current === id ? null : id));
  };

  const progressPercent = ((stageIndex + 1) / TOTAL_STAGES) * 100;

  return (
    <Section
      id="how-it-works"
      variant="surface"
      aria-labelledby="how-it-works-heading"
    >
      <Reveal>
        <div id="demo" className="flex min-w-0 flex-col gap-7 scroll-mt-20">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <SectionHeading
              title={HOW_IT_WORKS_CONTENT.title}
              description={HOW_IT_WORKS_CONTENT.subtitle}
              headingId="how-it-works-heading"
            />

            {/* Pipeline Playback Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                onClick={handleRunOrPause}
                className="min-h-11 gap-2 rounded-[10px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.985]"
              >
                {isPlaying ? (
                  <>
                    <Pause className="size-4" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="size-4" />
                    <span>
                      {stageIndex >= TOTAL_STAGES - 1 ? "Run again" : "Run demo"}
                    </span>
                  </>
                )}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleReplay}
                aria-label="Replay pipeline demo"
                className="min-h-11 gap-1.5 rounded-[10px] border-border-strong bg-surface px-3.5 text-sm font-medium text-foreground hover:bg-background"
              >
                <RotateCcw className="size-4" />
                <span>Replay</span>
              </Button>

              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handlePrev}
                  disabled={stageIndex === 0}
                  aria-label="Previous step"
                  className="size-11 rounded-[10px] border-border-strong bg-surface"
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  disabled={stageIndex >= TOTAL_STAGES - 1}
                  aria-label="Next step"
                  className="size-11 rounded-[10px] border-border-strong bg-surface"
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[13px] text-text-muted">
            <span>{HOW_IT_WORKS_CONTENT.exampleNotice}</span>
            <span>
              Step {stageIndex + 1} of {TOTAL_STAGES}
            </span>
          </div>

          {/* Progress indicator + 4 interactive stage tabs (Desktop) */}
          <div className="flex flex-col gap-3">
            <div
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={TOTAL_STAGES}
              aria-valuenow={stageIndex + 1}
              aria-label="Pipeline step progress"
              className="h-1 w-full overflow-hidden rounded-full bg-border"
            >
              <m.div
                className="h-full bg-primary"
                initial={false}
                animate={{ width: `${progressPercent}%` }}
                transition={{
                  duration: shouldReduceMotion ? 0 : MOTION_DURATION.base,
                  ease: MOTION_EASE,
                }}
              />
            </div>

            <ol className="hidden grid-cols-4 gap-3 lg:grid">
              {HOW_IT_WORKS_CONTENT.stages.map((stage, index) => {
                const isActive = index === stageIndex;
                return (
                  <li key={stage.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => handleSelectStage(index)}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "flex min-h-11 w-full flex-col gap-1 rounded-[10px] border p-3.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "border-primary bg-surface"
                          : "border-border bg-background hover:border-border-strong"
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono text-[13px] font-medium",
                          isActive ? "text-primary" : "text-text-muted"
                        )}
                      >
                        {stage.stepNumber} — {stage.label}
                      </span>
                      <span className="text-sm text-foreground-secondary">
                        {stage.caption}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Mobile compact vertical step timeline (one active step expanded) */}
            <ol className="flex flex-col gap-2 border-l border-border pl-4 lg:hidden">
              {HOW_IT_WORKS_CONTENT.stages.map((stage, index) => {
                const isActive = index === stageIndex;
                return (
                  <li key={stage.id} className="relative min-w-0">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute -left-5.25 top-4 size-2.5 rounded-full border-2 bg-background",
                        isActive ? "border-primary" : "border-border-strong"
                      )}
                    />
                    <button
                      type="button"
                      onClick={() => handleSelectStage(index)}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "flex min-h-11 w-full flex-col gap-1 rounded-[10px] border px-4 py-2.5 text-left transition-colors duration-150",
                        isActive
                          ? "border-primary bg-surface"
                          : "border-border bg-background"
                      )}
                    >
                      <span
                        className={cn(
                          "font-mono text-[13px] font-medium",
                          isActive ? "text-primary" : "text-foreground"
                        )}
                      >
                        {stage.stepNumber} — {stage.label}
                      </span>
                      {isActive ? (
                        <span className="text-sm text-foreground-secondary">
                          {stage.caption}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          {activeStage ? (
            <p className="sr-only" aria-live="polite">
              Current stage: {activeStage.stepNumber} {activeStage.label}.{" "}
              {activeStage.caption}
            </p>
          ) : null}

          {/* Desktop: balanced two-panel layout */}
          <div className="hidden gap-6 lg:grid lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <PipelineConversationPanel
                stageIndex={stageIndex}
                selectedMemoryId={selectedMemoryId}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
            <div className="min-w-0 lg:col-span-6">
              <PipelineCapsulePanel
                stageIndex={stageIndex}
                selectedMemoryId={selectedMemoryId}
                onSelectMemory={handleSelectMemory}
                shouldReduceMotion={shouldReduceMotion}
              />
            </div>
          </div>

          {/* Mobile: Before & After accessible tabs */}
          <div className="lg:hidden">
            <Tabs
              value={mobileTab}
              onValueChange={(value) => {
                if (value === "before" || value === "after") {
                  setMobileTab(value);
                }
              }}
            >
              <TabsList className="mb-3 grid h-11 w-full grid-cols-2 rounded-[10px] border border-border bg-surface p-1">
                <TabsTrigger
                  value="before"
                  className="min-h-9 rounded-[8px] text-sm font-medium"
                >
                  Before (Conversation)
                </TabsTrigger>
                <TabsTrigger
                  value="after"
                  className="min-h-9 rounded-[8px] text-sm font-medium"
                >
                  After (Capsule)
                </TabsTrigger>
              </TabsList>

              <TabsContent value="before">
                <PipelineConversationPanel
                  stageIndex={stageIndex}
                  selectedMemoryId={selectedMemoryId}
                  shouldReduceMotion={shouldReduceMotion}
                />
              </TabsContent>
              <TabsContent value="after">
                <PipelineCapsulePanel
                  stageIndex={stageIndex}
                  selectedMemoryId={selectedMemoryId}
                  onSelectMemory={handleSelectMemory}
                  shouldReduceMotion={shouldReduceMotion}
                />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
