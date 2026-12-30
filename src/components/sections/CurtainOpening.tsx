"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Curtain, CURTAIN_MS } from "@/components/ornaments/Curtain";
import { Divider } from "@/components/ornaments/Ornaments";
import { Button } from "@/components/ui/Button";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useLanguage } from "@/i18n/LanguageProvider";
import { formatDate } from "@/lib/format";
import { rise, settle, silk } from "@/lib/motion";
import { useTemplate, useUi, useWedding } from "@/site/SiteProvider";
import type { OpeningProps } from "./EnvelopeOpening";

/** The curtains have parted enough to see the first page. */
const REVEAL_MS = 450;

/** Silk curtains drawn across the invitation itself. Opening them shows the page already waiting behind. */
export function CurtainOpening({ guestName, onOpen, onReveal, onOpened }: OpeningProps) {
  const { t, locale } = useLanguage();
  const ui = useUi();
  const wedding = useWedding();
  const { group } = useTemplate();
  const prefersStill = useReducedMotion() ?? false;
  const still = prefersStill || wedding.appearance.motion === "reduced";
  const [opening, setOpening] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = () => {
    if (opening) return;
    setOpening(true);
    onOpen();
    timers.current = [setTimeout(onReveal, still ? 0 : REVEAL_MS), setTimeout(onOpened, still ? 200 : CURTAIN_MS)];
  };

  return (
    <motion.section
      aria-label={t(ui.youAreInvited)}
      className="fixed inset-0 z-50 overflow-hidden"
      exit={{ opacity: 0, transition: { duration: still ? 0.8 : 0.2, ease: silk } }}
    >
      <Curtain open={opening} still={still} woven={group === "khmer"} />
      <div className="on-dark absolute inset-0 overflow-y-auto overflow-x-hidden">
        <motion.div
          initial="hidden"
          animate={opening ? { opacity: 0, y: -18, transition: { duration: 0.5, ease: "easeIn" } } : "show"}
          className="flex min-h-full flex-col items-center justify-center px-7 pb-20 pt-32 text-center [text-shadow:0_1px_10px_rgb(0_0_0/.45)] short:pb-14 short:pt-24 squat:pb-4 squat:pt-20"
        >
          <motion.p variants={rise} custom={0.2} className="caps text-bronze squat:hidden">{t(ui.together)}</motion.p>
          <motion.h1 variants={rise} custom={0.35} className="names mt-3 text-bronze [--names:clamp(3.5rem,min(17vw,11vh),7.5rem)] !leading-[1.05] squat:mt-0 squat:[--names:2.75rem] lang-hero">
            <span className="block squat:inline">{t(wedding.groom.name)}</span>{" "}
            <span className="block text-[0.5em] text-gold squat:inline">&amp;</span>{" "}
            <span className="block squat:inline">{t(wedding.bride.name)}</span>
          </motion.h1>
          <motion.div variants={rise} custom={0.55} className="flex flex-col items-center">
            <Divider className="mt-4 short:mt-2 squat:hidden" />
            <p className="mt-4 text-[1.0625rem] short:mt-2">{t(guestName ? ui.requestCompanyOf : ui.requestCompany)}</p>
            {guestName && <p className="font-display text-[1.75rem] leading-snug sm:text-[2rem]">{guestName}</p>}
            <p className="mt-1 font-display text-xl sm:text-2xl">{formatDate(wedding.date, locale)}</p>
          </motion.div>
          <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: settle(1.1, 0.8) } }} style={{ "--site-ink": wedding.appearance.colors.ink } as CSSProperties} className="mt-8 [text-shadow:none] short:mt-5 squat:mt-3">
            <Button onClick={open}>{t(ui.openInvitation)}</Button>
          </motion.div>
        </motion.div>
      </div>
      <div className={`absolute right-3 top-3 bg-ivory/90 px-1 transition-opacity duration-500 ${opening ? "opacity-0" : ""}`}>
        <LanguageToggle />
      </div>
    </motion.section>
  );
}
