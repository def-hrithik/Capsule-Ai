"use client";

import * as m from "motion/react-m";
import { ArrowRight } from "lucide-react";
import { cn } from "cn";
import { Container } from "@/components/shared/Container";
import { buttonVariants } from "@/components/ui/button";
import { HERO_CONTENT } from "@/content/landing-page";
import {
  MOTION_DURATION,
  MOTION_EASE,
  MOTION_STAGGER,
} from "@/lib/motion";

export function Hero() {
  const { preview } = HERO_CONTENT;

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="relative w-full scroll-mt-20 border-b border-border bg-background py-16 md:py-[88px] lg:py-28"
    >
      <Container>
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-6">
            <m.h1
              id="hero-heading"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: MOTION_DURATION.hero,
                ease: MOTION_EASE,
              }}
              className="text-hero max-w-[14ch] text-foreground"
            >
              {HERO_CONTENT.headline}
            </m.h1>

            <m.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: MOTION_DURATION.hero,
                delay: MOTION_STAGGER.hero,
                ease: MOTION_EASE,
              }}
              className="max-w-xl text-base text-foreground-secondary sm:text-lg"
            >
              {HERO_CONTENT.supportingText}
            </m.p>

            <m.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: MOTION_DURATION.hero,
                delay: MOTION_STAGGER.hero * 2,
                ease: MOTION_EASE,
              }}
              className="flex w-full flex-col gap-3 pt-1 sm:w-auto sm:flex-row sm:items-center sm:gap-5"
            >
              <a
                href={HERO_CONTENT.primaryCta.href}
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "min-h-11 w-full justify-center gap-2 rounded-[10px] bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.985] sm:w-auto"
                )}
              >
                <span>{HERO_CONTENT.primaryCta.label}</span>
                <ArrowRight className="size-4" />
              </a>

              <a
                href={HERO_CONTENT.secondaryCta.href}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[10px] px-2 text-[15px] font-medium text-foreground-secondary underline decoration-border-strong underline-offset-4 transition-colors duration-150 hover:text-foreground hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:justify-start"
              >
                <span>{HERO_CONTENT.secondaryCta.label}</span>
                <ArrowRight className="size-3.5" />
              </a>
            </m.div>
          </div>

          <m.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION_DURATION.hero,
              delay: MOTION_STAGGER.hero * 2.5,
              ease: MOTION_EASE,
            }}
            className="min-w-0 lg:col-span-6"
          >
            <div
              aria-label="Example Context Capsule preview"
              className="overflow-hidden rounded-[12px] border border-border bg-surface"
            >
              {/* Capsule Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-secondary px-5 py-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="font-mono text-[13px] font-medium text-foreground">
                    {preview.projectName}
                  </span>
                  <span className="rounded border border-border-strong bg-surface px-1.5 py-0.5 font-mono text-[13px] text-primary">
                    {preview.version}
                  </span>
                </div>
                <span className="font-mono text-[13px] text-text-muted">
                  {preview.sampleLabel}
                </span>
              </div>

              {/* Capsule Body */}
              <div className="divide-y divide-border">
                <div className="px-5 py-3.5">
                  <div className="mb-2 font-mono text-[13px] text-text-muted">
                    architecture
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {preview.architecture.map((entry) => (
                      <div
                        key={entry.key}
                        className="rounded-md border border-border bg-background px-3 py-2 font-mono text-[13px]"
                      >
                        <span className="text-text-muted">{entry.key}: </span>
                        <span className="text-foreground">{entry.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="px-5 py-3.5">
                  <div className="mb-2 font-mono text-[13px] text-text-muted">
                    technical_decisions
                  </div>
                  <ul className="space-y-1.5 text-sm text-foreground">
                    {preview.decisions.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 size-1.5 shrink-0 rounded-full bg-primary"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="px-5 py-3.5">
                    <div className="mb-2 font-mono text-[13px] text-text-muted">
                      current_tasks
                    </div>
                    <ul className="space-y-2 text-sm">
                      {preview.openTasks.map((task) => (
                        <li
                          key={task.label}
                          className="flex flex-col gap-0.5 text-foreground"
                        >
                          <span>{task.label}</span>
                          <span className="font-mono text-[13px] text-success">
                            {task.state}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="px-5 py-3.5">
                    <div className="mb-2 font-mono text-[13px] text-text-muted">
                      conventions
                    </div>
                    <ul className="space-y-1.5 text-sm text-foreground-secondary">
                      {preview.conventions.map((conv) => (
                        <li key={conv}>{conv}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Capsule Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-secondary px-5 py-2.5 font-mono text-[13px] text-text-muted">
                <span>{preview.schemaVersion}</span>
                <span>JSON · Markdown export</span>
              </div>
            </div>
          </m.div>
        </div>
      </Container>
    </section>
  );
}
