"use client";

import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQ_CONTENT } from "@/content/faq";

export function Faq() {
  return (
    <Section id="faq" variant="default" aria-labelledby="faq-heading">
      <Reveal>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <SectionHeading
              eyebrow={FAQ_CONTENT.eyebrow}
              title={FAQ_CONTENT.title}
              description={FAQ_CONTENT.description}
              headingId="faq-heading"
            />
          </div>

          <div className="min-w-0 lg:col-span-7">
            <Accordion
              multiple={false}
              className="rounded-[12px] border border-border bg-surface px-5"
            >
              {FAQ_CONTENT.items.map((item) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className="border-border"
                >
                  <AccordionTrigger className="min-h-12 py-4 text-[15px] font-medium text-foreground hover:no-underline hover:text-primary">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-[15px] leading-relaxed text-foreground-secondary">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
