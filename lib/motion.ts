import type { Transition, Variants } from "motion/react";

export const MOTION_EASE = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATION = {
  fast: 0.15,
  base: 0.3,
  hero: 0.5,
  reveal: 0.5,
  demo: 1.1,
} as const;

export const MOTION_STAGGER = {
  hero: 0.08,
  list: 0.08,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;

export const fastTransition: Transition = {
  duration: MOTION_DURATION.fast,
  ease: MOTION_EASE,
};

export const baseTransition: Transition = {
  duration: MOTION_DURATION.base,
  ease: MOTION_EASE,
};

export const heroTransition: Transition = {
  duration: MOTION_DURATION.hero,
  ease: MOTION_EASE,
};

export const revealTransition: Transition = {
  duration: MOTION_DURATION.reveal,
  ease: MOTION_EASE,
};

export const demoTransition: Transition = {
  duration: MOTION_DURATION.demo,
  ease: MOTION_EASE,
};

export const revealVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: revealTransition,
  },
};

export const staggerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: MOTION_STAGGER.list,
    },
  },
};

export const staggerItemVariants: Variants = {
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
