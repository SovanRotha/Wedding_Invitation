"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { Petals } from "@/components/ornaments/Ornaments";
import { Spray } from "@/components/ornaments/Botanicals";
import { wedding } from "@/data/wedding";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ui } from "@/i18n/ui";
import { formatDate } from "@/lib/format";
import { rise, settle } from "@/lib/motion";

export function Hero({ opened }: { opened: boolean }) {
  const { t, locale } = useLanguage();
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["0%", "9%"]);
  const { hero } = wedding.photos;

  return (
    <section ref={ref} id="top" className="relative overflow-hidden lg:min-h-svh">
      <motion.div
        initial="hidden"
        animate={opened ? "show" : "hidden"}
        className="relative mx-auto flex max-w-[90rem] flex-col items-center pb-16 lg:min-h-svh lg:justify-center lg:pb-10 lg:pt-20"
      >
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 hidden [mask-image:linear-gradient(#000_78%,transparent)] lg:block"
          variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 2, delay: 0.5 } } }}
        >
          <Spray corner="bl" className="-bottom-10 -left-20 w-[27rem]" />
          <Spray corner="br" className="-bottom-24 -right-28 w-[26rem]" />
        </motion.div>

        <motion.div
          className="relative w-full lg:w-auto lg:bg-white lg:p-3 lg:shadow-paper"
          variants={{ hidden: { opacity: 0, scale: 1.05 }, show: { opacity: 1, scale: 1, transition: settle(1.8, 0.1) } }}
        >
          <div className="relative h-[72svh] min-h-[26rem] overflow-hidden max-lg:[mask-image:linear-gradient(#000_70%,transparent)] lg:aspect-[4/5] lg:h-[min(70svh,44rem)]">
            <motion.div className="absolute inset-0" style={{ y: drift }}>
              <Image
                src={hero.src}
                alt={t(hero.alt)}
                fill
                preload
                placeholder="blur"
                sizes="(min-width: 1024px) 560px, 160vw"
                className="grade origin-[50%_38%] scale-[1.35] object-cover object-[50%_38%] lg:scale-[1.2]"
              />
            </motion.div>
          </div>
          <div className="pointer-events-none absolute inset-5 hidden border border-white/70 lg:block" />
        </motion.div>

        <div className="relative -mt-[13svh] text-center lg:mt-0">
          <h1 className="names [--names:clamp(4.75rem,23vw,10rem)] !leading-[0.95] text-bronze lg:static lg:[--names:clamp(6.5rem,10.4vw,11.5rem)] lang-hero">
            <motion.span variants={rise} custom={0.5} className="block lg:absolute lg:bottom-[54svh] lg:right-[calc(50%+min(20svh,13rem))] lg:whitespace-nowrap">
              {t(wedding.groom.name)}
            </motion.span>{" "}
            <motion.span variants={rise} custom={0.75} className="block lg:absolute lg:bottom-[36svh] lg:left-[calc(50%+min(17svh,11rem))] lg:whitespace-nowrap">
              <span className="text-gold-dark lg:text-gold">&amp;</span> {t(wedding.bride.name)}
            </motion.span>
          </h1>
          <motion.p variants={rise} custom={1} className="caps mt-7">
            {t(ui.gettingMarried)}
          </motion.p>
          <motion.p variants={rise} custom={1.1} className="mt-1 font-display text-2xl sm:text-[1.75rem]">
            {formatDate(wedding.date, locale)}
          </motion.p>
        </div>
      </motion.div>
      {opened && <Petals />}
    </section>
  );
}
