import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Container } from "@/components/shared/Container";

const sectionVariants = cva(
  "relative w-full scroll-mt-20 py-16 md:py-[88px] lg:py-28",
  {
    variants: {
      variant: {
        default: "bg-background",
        surface: "bg-surface-secondary border-y border-border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface SectionProps
  extends React.ComponentProps<"section">,
    VariantProps<typeof sectionVariants> {
  children: React.ReactNode;
  containerClassName?: string;
}

export function Section({
  variant = "default",
  className,
  containerClassName,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(sectionVariants({ variant }), className)}
      {...props}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
