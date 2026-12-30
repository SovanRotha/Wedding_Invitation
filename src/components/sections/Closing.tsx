"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Divider, Petals } from "@/components/ornaments/Ornaments";
import { Skyline, Spray } from "@/components/ornaments/Botanicals";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useTemplate, useUi, useWedding } from "@/site/SiteProvider";
import { formatDate } from "@/lib/format";

export function Closing() {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const { backdrop } = useTemplate();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // The last photograph dissolves into the paper as the guest reaches the end.
  const fade = useTransform(scrollYProgress, [0.35, 1], [1, 0.45]);
  const { closing } = wedding.photos;

  return (
    <footer ref={ref} className="relative overflow-hidden">
      {closing && <motion.div style={{ opacity: fade }} className="relative h-[58svh] min-h-80 [mask-image:linear-gradient(transparent,#000_22%,#000_55%,transparent)]">
        <PhotoImage photo={closing} alt={t(closing.alt)} fill sizes="100vw" className="object-cover sepia-[.35]" />
      </motion.div>}
      <div className={`gutter relative ${closing ? "-mt-16" : "pt-24"} flex flex-col items-center text-center ${"skyline" in backdrop ? "pb-72 sm:pb-[max(18rem,25vw)]" : "pb-44 sm:pb-52"}`}>
        <h2 className="max-w-3xl lang-title">
          <RevealText text={t(ui.closing)} />
        </h2>
        <Reveal delay={0.2} className="mt-8 flex flex-col items-center">
          <Divider />
          <p className="names mt-7 text-bronze [--names:clamp(3.5rem,15vw,7rem)]">
            {t(wedding.groom.name)} <span className="text-bronze">&amp;</span> {t(wedding.bride.name)}
          </p>
          <p className="mt-3 font-display text-xl sm:text-2xl">{formatDate(wedding.date, locale)}</p>
        </Reveal>
      </div>
      {"skyline" in backdrop ? (
        <Skyline image={backdrop.skyline} />
      ) : (
        <>
          <Spray corner="bl" className="-bottom-12 -left-14 w-52 sm:w-80 lg:w-[26rem]" />
          <Spray corner="br" className="-bottom-12 -right-14 w-52 sm:w-80 lg:w-[26rem]" />
        </>
      )}
      <Petals />
    </footer>
  );
}
