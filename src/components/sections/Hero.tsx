"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Divider, Frame, Gable, Petals } from "@/components/ornaments/Ornaments";
import { Satin, Spray } from "@/components/ornaments/Botanicals";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useTemplate, useUi, useWedding } from "@/site/SiteProvider";
import { formatDate } from "@/lib/format";
import { rise, settle } from "@/lib/motion";

export function Hero({ opened }: { opened: boolean }) {
  const { hero } = useTemplate();
  const Layout = { portrait: PortraitHero, arch: ArchHero, panel: PanelHero, gable: GableHero }[hero];
  return <Layout opened={opened} />;
}

const appear = { hidden: { opacity: 0, scale: 1.05 }, show: { opacity: 1, scale: 1, transition: settle(1.8, 0.1) } };

/** The opening photograph, or satin until one is chosen. */
function HeroPhoto({ sizes, className = "" }: { sizes: string; className?: string }) {
  const { t } = useLanguage();
  const { hero } = useWedding().photos;
  return hero ? <PhotoImage photo={hero} alt={t(hero.alt)} fill preload sizes={sizes} className={`grade object-cover ${className}`} /> : <Satin eager />;
}

/** Names, and the date beneath them, in the order both simpler layouts read. */
function Names({ className }: { className: string }) {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  return (
    <>
      <motion.h1 variants={rise} custom={0.5} className={`names text-bronze lang-hero ${className}`}>
        {t(wedding.groom.name)} <span className="text-gold-dark in-[.on-dark]:text-gold">&amp;</span> {t(wedding.bride.name)}
      </motion.h1>
      <motion.div variants={rise} custom={0.8} className="flex flex-col items-center">
        <Divider className="mt-5" />
        <p className="caps mt-5">{t(wedding.subtitle) || t(ui.gettingMarried)}</p>
        <p className="mt-1 font-display text-2xl sm:text-[1.75rem]">{formatDate(wedding.date, locale)}</p>
      </motion.div>
    </>
  );
}

/** A tall arch with flowers at its feet, and the names written below. */
function ArchHero({ opened }: { opened: boolean }) {
  return (
    <section id="top" className="relative overflow-hidden">
      <motion.div initial="hidden" animate={opened ? "show" : "hidden"} className="relative mx-auto flex max-w-[90rem] flex-col items-center px-6 pb-16 pt-24 text-center lg:pb-20">
        <motion.div variants={appear} className="relative h-[50svh] min-h-[20rem] w-[min(100%,40svh)] min-w-[17rem]">
          <div aria-hidden="true" className="absolute -inset-3 rounded-t-full border border-gold" />
          <div className="absolute inset-0 overflow-hidden rounded-t-full">
            <HeroPhoto sizes="(min-width: 1024px) 520px, 100vw" />
          </div>
          <Spray corner="bl" eager className="-bottom-12 -left-20 w-48 sm:-left-36 sm:w-72" />
          <Spray corner="br" eager className="-bottom-12 -right-20 w-48 sm:-right-36 sm:w-72" />
        </motion.div>
        <Names className="relative mt-12 [--names:clamp(3.25rem,14vw,7.5rem)] !leading-[1.1]" />
      </motion.div>
      {opened && <Petals />}
    </section>
  );
}

/** The photograph fills one half of the screen; the names are set on satin in the other. */
function PanelHero({ opened }: { opened: boolean }) {
  const { dark } = useTemplate();
  return (
    <section id="top" className="relative overflow-hidden pt-16">
      <motion.div initial="hidden" animate={opened ? "show" : "hidden"} className="grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-2">
        <div className="relative h-[54svh] min-h-80 overflow-hidden lg:h-auto">
          <motion.div variants={appear} className="absolute inset-0">
            <HeroPhoto sizes="(min-width: 1024px) 50vw, 100vw" />
          </motion.div>
        </div>
        <div className={`relative flex flex-col items-center justify-center overflow-hidden bg-cream px-10 py-24 text-center ${dark ? "on-dark" : ""}`}>
          <Satin eager />
          <div className={`absolute inset-0 ${dark ? "bg-black/30" : "bg-ivory/60"}`} />
          <Frame className="inset-4 sm:inset-6" />
          <div className="relative flex flex-col items-center">
            <Names className="[--names:clamp(3.5rem,min(15vw,8.5vh),7rem)] lg:[--names:clamp(4rem,7vw,7.5rem)] !leading-[1.1]" />
          </div>
        </div>
      </motion.div>
      {opened && <Petals />}
    </section>
  );
}

/** The photograph in a temple doorway, with the names beside it and Angkor Wat along the horizon. */
function GableHero({ opened }: { opened: boolean }) {
  const { dark, backdrop } = useTemplate();
  const scene = "skyline" in backdrop;
  return (
    <section id="top" className={`relative overflow-hidden bg-cream pt-16 ${dark ? "on-dark" : ""}`}>
      <div className="absolute inset-x-0 bottom-0 top-16">
        <Satin eager />
        {!scene && <div className={`absolute inset-0 ${dark ? "bg-black/35" : "bg-ivory/50"}`} />}
      </div>
      <motion.div
        initial="hidden"
        animate={opened ? "show" : "hidden"}
        className={`relative mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 pt-10 text-center lg:min-h-[calc(100svh-4rem)] lg:flex-row lg:justify-between lg:gap-16 ${scene ? "pb-64 lg:pb-[17vw]" : "pb-20 lg:pb-10"}`}
      >
        <motion.div variants={appear} className="relative shrink-0">
          <Gable className="h-[42svh] min-h-[19rem] lg:h-[min(62svh,38rem)]">
            <HeroPhoto sizes="(min-width: 1024px) 460px, 80vw" />
          </Gable>
          <Spray corner="bl" eager className="-bottom-8 -left-14 w-36 sm:-left-20 sm:w-48 lg:w-56" />
        </motion.div>
        <div className="flex flex-col items-center lg:flex-1">
          <Names className="[--names:clamp(3.25rem,min(14vw,8vh),6.5rem)] lg:[--names:clamp(4rem,6.6vw,7rem)] !leading-[1.1]" />
        </div>
      </motion.div>
      {opened && <Petals />}
    </section>
  );
}

/** Names overlapping a framed photograph. */
function PortraitHero({ opened }: { opened: boolean }) {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const ref = useRef<HTMLElement>(null);
  const prefersStill = useReducedMotion();
  const still = prefersStill || wedding.appearance.motion === "reduced";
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
          variants={appear}
        >
          <div className="relative h-[72svh] min-h-[26rem] overflow-hidden max-lg:[mask-image:linear-gradient(#000_70%,transparent)] lg:aspect-[4/5] lg:h-[min(70svh,44rem)]">
            <motion.div className="absolute inset-0" style={{ y: drift }}>
              {hero ? (
                <PhotoImage
                  photo={hero}
                  alt={t(hero.alt)}
                  fill
                  preload
                  sizes="(min-width: 1024px) 560px, 160vw"
                  style={{ transformOrigin: hero.focus }}
                  className="grade scale-[1.35] object-cover lg:scale-[1.2]"
                />
              ) : (
                <Satin eager />
              )}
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
            {t(wedding.subtitle) || t(ui.gettingMarried)}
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
