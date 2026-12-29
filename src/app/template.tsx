"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Remounts on every navigation, so each page fades in. */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }}>
      {children}
    </motion.div>
  );
}
