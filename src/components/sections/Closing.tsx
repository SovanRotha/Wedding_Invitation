"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { Divider, Petals } from "@/components/ornaments/Ornaments";
import { Spray } from "@/components/ornaments/Botanicals";
import { Reveal, RevealText } from "@/components/ui/Reveal";
import { wedding } from "@/data/wedding";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ui } from "@/i18n/ui";
import { formatDate } from "@/lib/format";

export function Closing() {
  const { t, locale } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  // The last photograph dissolves into the paper as the guest reaches the end.
  const fade = useTransform(scrollYProgress, [0.35, 1], [1, 0.45]);
  const { closing } = wedding.photos;

  return (
    <footer ref={ref} className="relative overflow-hidden">
      <motion.div style={{ opacity: fade }} className="relative h-[58svh] min-h-80 [mask-image:linear-gradient(transparent,#000_22%,#000_55%,transparent)]">
        <Image src={closing.src} alt={t(closing.alt)} fill sizes="100vw" placeholder="blur" className="object-cover object-[60%_30%] sepia-[.35]" />
      </motion.div>
      <div className="gutter relative -mt-16 flex flex-col items-center pb-44 text-center sm:pb-52">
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
      <Spray corner="bl" className="-bottom-12 -left-14 w-52 sm:w-80 lg:w-[26rem]" />
      <Spray corner="br" className="-bottom-12 -right-14 w-52 sm:w-80 lg:w-[26rem]" />
      <Petals />
    </footer>
  );
}
