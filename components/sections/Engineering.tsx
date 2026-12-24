import { Reveal } from "@/components/motion/Reveal";
import { ArchitectureDiagram } from "@/components/sections/ArchitectureDiagram";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { ENGINEERING_CONTENT } from "@/content/architecture";

export function Engineering() {
  return (
    <Section
      id="engineering"
      variant="default"
      aria-labelledby="engineering-heading"
    >
      <Reveal>
        <div className="flex flex-col gap-12">
          <SectionHeading
            eyebrow={ENGINEERING_CONTENT.eyebrow}
            title={ENGINEERING_CONTENT.title}
            description={ENGINEERING_CONTENT.description}
            headingId="engineering-heading"
          />

          <ArchitectureDiagram />

          {/* Verified & Documented Stack */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-foreground">
              Technical Stack
            </h3>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ENGINEERING_CONTENT.stack.map((item) => (
                <div
                  key={item.layer}
                  className="flex min-w-0 flex-col justify-between gap-2 rounded-[12px] border border-border bg-surface p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold text-foreground">
                      {item.layer}
                    </span>
                    <span className="font-mono text-[13px] text-primary">
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground-secondary">
                    {item.technologies}
                  </p>
                  <p className="font-mono text-[13px] text-text-muted">
                    Source: {item.evidence}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Real Engineering Decisions */}
          <div className="flex flex-col gap-4">
            <h3 className="text-lg font-semibold text-foreground">
              Core Engineering Decisions
            </h3>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {ENGINEERING_CONTENT.challenges.map((challenge) => (
                <article
                  key={challenge.title}
                  className="flex min-w-0 flex-col justify-between gap-4 rounded-[12px] border border-border bg-surface p-5"
                >
                  <div className="flex flex-col gap-3">
                    <h4 className="text-base font-semibold leading-snug text-foreground">
                      {challenge.title}
                    </h4>
                    <dl className="flex flex-col gap-2.5 text-sm leading-relaxed">
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Problem
                        </dt>
                        <dd className="text-foreground-secondary">
                          {challenge.problem}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Approach
                        </dt>
                        <dd className="text-foreground">{challenge.approach}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Why
                        </dt>
                        <dd className="text-foreground-secondary">
                          {challenge.why}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[13px] text-text-muted">
                          Trade-off
                        </dt>
                        <dd className="text-foreground-secondary">
                          {challenge.tradeoff}
                        </dd>
                      </div>
                    </dl>
                  </div>
                  <p className="border-t border-border pt-3 font-mono text-[13px] text-text-muted">
                    Spec: {challenge.source}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
