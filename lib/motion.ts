import type { Transition, Variants } from "motion/react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  press: 0.12,
  fast: 0.15,
  accordion: 0.22,
  base: 0.25,
  reveal: 0.45,
  hero: 0.45,
  pipeline: 0.65,
} as const;

export const MOTION_STAGGER = {
  hero: 0.07,
  list: 0.06,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.05,
} as const;

export const fastTransition: Transition = {
  duration: MOTION_DURATION.fast,
  ease: MOTION_EASE,
};

export const baseTransition: Transition = {
  duration: MOTION_DURATION.base,
  ease: MOTION_EASE,
};

export const pipelineTransition: Transition = {
  duration: MOTION_DURATION.pipeline,
  ease: MOTION_EASE,
};

export const revealTransition: Transition = {
  duration: MOTION_DURATION.reveal,
  ease: MOTION_EASE,
};

export const revealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: revealTransition,
  },
};
