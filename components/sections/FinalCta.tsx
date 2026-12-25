import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "cn";
import { Reveal } from "@/components/motion/Reveal";
import { Section } from "@/components/shared/Section";
import { buttonVariants } from "@/components/ui/button";
import { FINAL_CTA_CONTENT } from "@/content/landing-page";

export function FinalCta() {
  return (
    <Section id="cta" variant="default" className="border-t border-border">
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-6 rounded-[12px] border border-border bg-surface p-7 sm:p-10 md:flex-row md:items-center">
          <div className="flex min-w-0 max-w-xl flex-col gap-2.5">
            <h2 className="text-section-heading text-foreground">
              {FINAL_CTA_CONTENT.headline}
            </h2>
            <p className="text-base text-foreground-secondary sm:text-[17px]">
              {FINAL_CTA_CONTENT.supportingText}
            </p>
          </div>

          <Link
            href={FINAL_CTA_CONTENT.primaryCta.href}
            className={cn(
              buttonVariants({ size: "lg" }),
              "min-h-11 w-full shrink-0 justify-center gap-2 rounded-[10px] bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-[background-color,transform] duration-150 hover:bg-primary-hover active:scale-[0.985] sm:w-auto"
            )}
          >
            <span>{FINAL_CTA_CONTENT.primaryCta.label}</span>
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </Reveal>
    </Section>
  );
}
