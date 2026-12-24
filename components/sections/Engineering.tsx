"use client";

import { Reveal } from "@/components/motion/Reveal";
import { ArchitectureDiagram } from "@/components/sections/ArchitectureDiagram";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ENGINEERING_CONTENT } from "@/content/architecture";

export function Engineering() {
  return (
    <Section
      id="engineering"
      variant="default"
      aria-labelledby="engineering-heading"
    >
      <Reveal>
        <div className="flex min-w-0 flex-col gap-10 lg:gap-12">
          <SectionHeading
            title={ENGINEERING_CONTENT.title}
            description={ENGINEERING_CONTENT.subtitle}
            headingId="engineering-heading"
          />

          {/* A. Architecture */}
          <ArchitectureDiagram />

          {/* B. Technology stack */}
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-lg font-semibold text-foreground">
              Technology stack
            </h3>
            <div className="divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-surface">
              {ENGINEERING_CONTENT.stack.map((item) => (
                <div
                  key={item.category}
                  className="grid grid-cols-1 gap-1.5 px-5 py-3.5 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:items-baseline md:gap-6"
                >
                  <span className="font-mono text-[13px] font-medium text-foreground">
                    {item.category}
                  </span>
                  <span className="text-sm text-foreground-secondary">
                    {item.items}
                  </span>
                  <span className="font-mono text-[13px] text-primary md:text-right">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* C. Engineering decisions */}
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="text-lg font-semibold text-foreground">
              Engineering decisions
            </h3>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {ENGINEERING_CONTENT.decisions.map((decision) => (
                <article
                  key={decision.id}
                  className="flex min-w-0 flex-col justify-between gap-3 rounded-[12px] border border-border bg-surface p-5"
                >
                  <div className="flex flex-col gap-3">
                    <h4 className="text-[15px] font-semibold text-foreground">
                      {decision.title}
                    </h4>
                    <dl className="flex flex-col gap-2 text-sm leading-relaxed">
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Problem
                        </dt>
                        <dd className="text-foreground-secondary">
                          {decision.problem}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Approach
                        </dt>
                        <dd className="text-foreground">{decision.approach}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Trade-off
                        </dt>
                        <dd className="text-foreground-secondary">
                          {decision.tradeoff}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <Accordion multiple={false} className="border-t border-border">
                    <AccordionItem value={decision.id} className="border-b-0">
                      <AccordionTrigger className="min-h-11 py-2.5 font-mono text-[13px] font-medium text-primary hover:no-underline">
                        Details · {decision.source}
                      </AccordionTrigger>
                      <AccordionContent className="pb-1 text-sm leading-relaxed text-foreground-secondary">
                        {decision.detail}
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </article>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
