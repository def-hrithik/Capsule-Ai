import * as React from "react";
import { cn } from "cn";

export interface CapsuleMarkProps {
  className?: string;
}

export function CapsuleMark({ className }: CapsuleMarkProps) {
  return (
    <svg
      viewBox="0 0 34 20"
      fill="none"
      aria-hidden="true"
      className={cn("h-5 w-8.5 shrink-0 text-foreground", className)}
    >
      <rect
        x="1"
        y="1"
        width="32"
        height="18"
        rx="9"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line
        x1="17"
        y1="1"
        x2="17"
        y2="19"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="10.5" cy="10" r="2.25" className="fill-primary" />
    </svg>
  );
}
