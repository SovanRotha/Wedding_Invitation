"use client";

import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi } from "@/site/SiteProvider";
import { settle } from "@/lib/motion";
import type { Text } from "@/lib/types";
import type { MusicControls } from "@/lib/useMusic";

/** Floating play/pause control for the couple's song. */
export function MusicButton({ title, playing, play, pause }: Pick<MusicControls, "playing" | "play" | "pause"> & { title: Text }) {
  const { t } = useLanguage();
  const ui = useUi();
  const Icon = playing ? Pause : Play;
  const label = t(playing ? ui.pauseMusic : ui.playMusic);
  return (
    <motion.button
      type="button"
      onClick={playing ? pause : play}
      aria-label={label}
      title={`${label} · ${t(title)}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={settle(1, 1.6)}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 grid size-13 place-items-center rounded-full border border-gold bg-ivory/95 text-ink shadow-paper sm:right-6"
    >
      <motion.span
        aria-hidden="true"
        className="absolute inset-1 rounded-full border border-dashed border-gold/80"
        animate={playing ? { rotate: 360 } : { rotate: 0 }}
        transition={playing ? { duration: 18, repeat: Infinity, ease: "linear" } : settle(0.8)}
      />
      <Icon className={`size-4 ${playing ? "" : "translate-x-px"}`} strokeWidth={1.5} fill="currentColor" aria-hidden="true" />
    </motion.button>
  );
}
