import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PROBLEM_CONTENT } from "@/content/landing-page";

export function Problem() {
  return (
    <Section id="problem" variant="default" aria-labelledby="problem-heading">
      <Reveal>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="min-w-0 lg:col-span-5">
            <SectionHeading
              title={PROBLEM_CONTENT.title}
              headingId="problem-heading"
            />
          </div>

          <ul className="min-w-0 divide-y divide-border border-y border-border lg:col-span-7">
            {PROBLEM_CONTENT.statements.map((item) => (
              <li
                key={item.number}
                className="flex items-baseline gap-4 py-5 sm:py-6"
              >
                <span className="shrink-0 font-mono text-sm font-medium text-primary">
                  {item.number}
                </span>
                <span className="text-lg font-medium text-foreground sm:text-xl">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </Section>
  );
}
