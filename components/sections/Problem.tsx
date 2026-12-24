import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PROBLEM_CONTENT } from "@/content/landing-page";

export function Problem() {
  return (
    <Section id="problem" variant="default" aria-labelledby="problem-heading">
      <Reveal>
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <SectionHeading
              eyebrow={PROBLEM_CONTENT.eyebrow}
              title={PROBLEM_CONTENT.title}
              headingId="problem-heading"
            />
          </div>

          <div className="min-w-0 divide-y divide-border border-y border-border lg:col-span-7">
            {PROBLEM_CONTENT.statements.map((item) => (
              <div
                key={item.number}
                className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-4 sm:py-7"
              >
                <span className="font-mono text-sm font-medium text-primary">
                  {item.number}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold leading-snug text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-foreground-secondary">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
