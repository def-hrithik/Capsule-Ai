import { cn } from "cn";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import {
  BUILT_VS_PLANNED_CONTENT,
  type ImplementationStatus,
} from "@/content/architecture";

const STATUS_CLASS: Record<ImplementationStatus, string> = {
  Implemented: "text-success border-success/40 bg-success/10",
  "In progress": "text-primary border-primary/40 bg-primary/10",
  Planned: "text-foreground-secondary border-border-strong bg-background",
  "Not verified": "text-warning border-warning/40 bg-warning/10",
};

export function BuiltVsPlanned() {
  return (
    <Section id="status" variant="surface" aria-labelledby="status-heading">
      <Reveal>
        <div className="flex min-w-0 flex-col gap-8">
          <SectionHeading
            title={BUILT_VS_PLANNED_CONTENT.title}
            description={BUILT_VS_PLANNED_CONTENT.subtitle}
            headingId="status-heading"
          />

          <div className="divide-y divide-border overflow-hidden rounded-[12px] border border-border bg-surface">
            {BUILT_VS_PLANNED_CONTENT.items.map((item) => (
              <div
                key={item.capability}
                className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-[minmax(0,1fr)_8.5rem] md:items-center md:gap-6"
              >
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[15px] font-medium text-foreground">
                    {item.capability}
                  </span>
                  <span className="text-sm text-foreground-secondary">
                    {item.scope}
                  </span>
                </div>
                <div className="md:flex md:justify-end">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-[13px] font-medium",
                      STATUS_CLASS[item.status]
                    )}
                  >
                    {item.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
