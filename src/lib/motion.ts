import type { Transition, Variants } from "framer-motion";

/** The one easing curve used across the site: quick to answer, slow to settle. */
export const silk = [0.22, 1, 0.36, 1] as const;

export const settle = (duration = 1.1, delay = 0): Transition => ({ duration, delay, ease: silk });

export const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: (delay: number = 0) => ({ opacity: 1, y: 0, transition: settle(1.1, delay) }),
};
