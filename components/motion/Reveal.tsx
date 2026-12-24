"use client";

import * as React from "react";
import * as m from "motion/react-m";
import { cn } from "cn";
import { MOTION_VIEWPORT, revealVariants } from "@/lib/motion";

const emptySubscribe = () => () => {};

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const forceVisible = React.useSyncExternalStore(
    emptySubscribe,
    () => !("IntersectionObserver" in window),
    () => false
  );

  return (
    <m.div
      data-reveal=""
      initial="hidden"
      whileInView="visible"
      animate={forceVisible ? "visible" : undefined}
      viewport={MOTION_VIEWPORT}
      variants={revealVariants}
      transition={{ delay }}
      className={cn("min-w-0", className)}
    >
      {children}
    </m.div>
  );
}
