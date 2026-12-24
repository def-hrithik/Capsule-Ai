import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const sectionHeadingVariants = cva("flex flex-col gap-3 min-w-0", {
  variants: {
    align: {
      left: "items-start text-left max-w-2xl",
      center: "items-center text-center mx-auto max-w-2xl",
    },
  },
  defaultVariants: {
    align: "left",
  },
});

export interface SectionHeadingProps
  extends VariantProps<typeof sectionHeadingVariants> {
  eyebrow?: string;
  title: string;
  description?: string;
  headingId?: string;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  headingId,
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn(sectionHeadingVariants({ align }), className)}>
      {eyebrow ? (
        <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-primary">
          {eyebrow}
        </span>
      ) : null}
      <h2 id={headingId} className="text-section-heading text-foreground">
        {title}
      </h2>
      {description ? (
        <p className="text-base text-foreground-secondary sm:text-[17px]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
