"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { rise, settle } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div className={className} variants={rise} custom={delay} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px 0px -12% 0px" }}>
      {children}
    </motion.div>
  );
}

/** Uncovers a photograph from the bottom up while it eases back to size. */
export function RevealImage({ children, className = "", delay = 0 }: RevealProps) {
  return (
    <motion.div className={`overflow-hidden ${className}`} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
      <motion.div
        className="size-full"
        variants={{
          hidden: { clipPath: "inset(100% 0% 0% 0%)", scale: 1.12 },
          show: { clipPath: "inset(0% 0% 0% 0%)", scale: 1, transition: settle(1.5, delay) },
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** Lifts a line of text word by word from behind an invisible edge. */
export function RevealText({ text, className }: { text: string; className?: string }) {
  return (
    <motion.span key={text} className={className} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.6 }} transition={{ staggerChildren: 0.09 }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, i) => (
          <span key={i}>
            <span className="-my-[0.3em] inline-block overflow-hidden py-[0.3em] align-bottom">
              <motion.span className="inline-block" variants={{ hidden: { y: "115%" }, show: { y: 0, transition: settle(1.1) } }}>
                {word}
              </motion.span>
            </span>{" "}
          </span>
        ))}
      </span>
    </motion.span>
  );
}
