"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "cn";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { HOW_IT_WORKS_CONTENT } from "@/content/landing-page";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";

export function HowItWorks() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const shouldReduceMotion = useReducedMotion();
  const activeStep =
    HOW_IT_WORKS_CONTENT.steps[activeIndex] ?? HOW_IT_WORKS_CONTENT.steps[0];

  return (
    <Section
      id="how-it-works"
      variant="surface"
      aria-labelledby="how-it-works-heading"
    >
      <Reveal>
        <div className="flex min-w-0 flex-col gap-10 lg:gap-12">
          <SectionHeading
            eyebrow={HOW_IT_WORKS_CONTENT.eyebrow}
            title={HOW_IT_WORKS_CONTENT.title}
            description={HOW_IT_WORKS_CONTENT.description}
            headingId="how-it-works-heading"
          />

          {/* Desktop interactive split layout */}
          <div className="hidden gap-8 lg:grid lg:grid-cols-12 lg:items-start">
            <ol className="flex min-w-0 flex-col gap-3 lg:col-span-6">
              {HOW_IT_WORKS_CONTENT.steps.map((step, index) => {
                const isActive = index === activeIndex;
                return (
                  <li key={step.id} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "flex w-full min-w-0 flex-col gap-2 rounded-[12px] border p-5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        isActive
                          ? "border-primary bg-surface"
                          : "border-border bg-background hover:border-border-strong"
                      )}
                    >
                      <div className="flex w-full min-w-0 items-center justify-between gap-3">
                        <span className="font-mono text-[13px] font-medium text-primary">
                          {step.stepNumber} — {step.title}
                        </span>
                        <span className="font-mono text-[13px] text-text-muted">
                          {step.statusLabel}
                        </span>
                      </div>
                      <p className="text-[15px] leading-relaxed text-foreground-secondary">
                        {step.summary}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-6">
              {activeStep ? (
                <div className="overflow-hidden rounded-[12px] border border-border bg-surface">
                  <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-secondary px-5 py-3.5">
                    <span className="font-mono text-[13px] font-medium text-foreground">
                      Step {activeStep.stepNumber} · {activeStep.title}
                    </span>
                    <span className="font-mono text-[13px] text-text-muted">
                      {activeStep.statusLabel}
                    </span>
                  </div>

                  <AnimatePresence mode="wait">
                    <m.div
                      key={activeStep.id}
                      initial={
                        shouldReduceMotion ? false : { opacity: 0, y: 8 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? undefined : { opacity: 0, y: -6 }
                      }
                      transition={{
                        duration: shouldReduceMotion ? 0 : MOTION_DURATION.base,
                        ease: MOTION_EASE,
                      }}
                      className="flex min-w-0 flex-col gap-5 p-6"
                    >
                      <div className="min-w-0 rounded-[10px] border border-border bg-background p-4">
                        <p className="mb-3 font-mono text-[13px] font-medium text-primary [overflow-wrap:anywhere]">
                          {activeStep.visualTitle}
                        </p>
                        <ul className="space-y-2 font-mono text-[13px] leading-relaxed text-foreground-secondary">
                          {activeStep.visualLines.map((line) => (
                            <li
                              key={line}
                              className="[overflow-wrap:anywhere]"
                            >
                              {line}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-[15px] leading-relaxed text-foreground-secondary">
                        {activeStep.explanation}
                      </p>
                    </m.div>
                  </AnimatePresence>
                </div>
              ) : null}
            </div>
          </div>

          {/* Mobile & Tablet vertical timeline */}
          <ol className="relative flex min-w-0 flex-col gap-6 border-l border-border pl-5 sm:pl-6 lg:hidden">
            {HOW_IT_WORKS_CONTENT.steps.map((step) => (
              <li key={step.id} className="relative min-w-0">
                <span
                  aria-hidden="true"
                  className="absolute -left-6.25 top-1.5 size-2.5 rounded-full border-2 border-primary bg-background sm:-left-7.25"
                />
                <div className="flex min-w-0 flex-col gap-3 rounded-[12px] border border-border bg-surface p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-mono text-sm font-semibold text-primary">
                      {step.stepNumber} — {step.title}
                    </h3>
                    <span className="font-mono text-[13px] text-text-muted">
                      {step.statusLabel}
                    </span>
                  </div>
                  <p className="text-[15px] text-foreground">{step.summary}</p>
                  <div className="min-w-0 rounded-[10px] border border-border bg-background p-3.5">
                    <p className="mb-2 font-mono text-[13px] font-medium text-foreground [overflow-wrap:anywhere]">
                      {step.visualTitle}
                    </p>
                    <ul className="space-y-1.5 font-mono text-[13px] text-foreground-secondary">
                      {step.visualLines.map((line) => (
                        <li key={line} className="[overflow-wrap:anywhere]">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="text-sm text-foreground-secondary">
                    {step.explanation}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>
    </Section>
  );
}
