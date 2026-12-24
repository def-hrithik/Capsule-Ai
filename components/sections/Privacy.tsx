import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { PRIVACY_CONTENT } from "@/content/architecture";

export function Privacy() {
  return (
    <Section id="privacy" variant="surface" aria-labelledby="privacy-heading">
      <Reveal>
        <div className="flex flex-col gap-10">
          <SectionHeading
            eyebrow={PRIVACY_CONTENT.eyebrow}
            title={PRIVACY_CONTENT.title}
            description={PRIVACY_CONTENT.description}
            headingId="privacy-heading"
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PRIVACY_CONTENT.rows.map((group) => (
              <div
                key={group.category}
                className="flex min-w-0 flex-col gap-4 rounded-[12px] border border-border bg-surface p-5 sm:p-6"
              >
                <h3 className="border-b border-border pb-3 font-mono text-[13px] font-medium uppercase tracking-wider text-primary">
                  {group.category}
                </h3>
                <ul className="flex flex-col gap-4">
                  {group.items.map((item) => (
                    <li key={item.title} className="flex flex-col gap-1">
                      <span className="text-[15px] font-semibold text-foreground">
                        {item.title}
                      </span>
                      <p className="text-sm leading-relaxed text-foreground-secondary">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
