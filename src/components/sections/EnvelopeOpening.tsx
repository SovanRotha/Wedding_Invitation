"use client";

import { motion } from "framer-motion";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pearls, Satin, Spray, WaxSeal } from "@/components/ornaments/Botanicals";
import { Divider, Frame } from "@/components/ornaments/Ornaments";
import { Button } from "@/components/ui/Button";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useTemplate, useUi, useWedding } from "@/site/SiteProvider";
import { formatDate, formatTime } from "@/lib/format";
import { settle, silk } from "@/lib/motion";

const OPENING_MS = 1900;

export interface OpeningProps {
  guestName: string | null;
  /** Fires inside the click, so audio may start. */
  onOpen: () => void;
  /** Fires when the page behind comes into view, if that is before the opening ends. */
  onReveal: () => void;
  /** Fires once the opening has finished. */
  onOpened: () => void;
}

/**
 * The invitation on satin. The card slides up out of its envelope on
 * arrival; opening it lets the envelope fall away and brings the card forward.
 */
export function EnvelopeOpening({ guestName, onOpen, onOpened }: Omit<OpeningProps, "onReveal">) {
  const { t } = useLanguage();
  const ui = useUi();
  const { art, card, crest } = useTemplate();
  const [opening, setOpening] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    if (opening) return;
    setOpening(true);
    onOpen();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(onOpened, still ? 300 : OPENING_MS);
  };

  const envelope = {
    initial: { opacity: 0, y: 30 },
    animate: opening ? { opacity: 0, y: 160 } : { opacity: 1, y: 0 },
    transition: opening ? { duration: 1.1, ease: [0.5, 0, 0.75, 0.4] as const } : settle(1.2, 0.1),
  };

  return (
    <motion.section
      aria-label={t(ui.youAreInvited)}
      className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-cream"
      exit={{ opacity: 0, transition: { duration: 1.1, ease: silk } }}
    >
      <div className="relative flex min-h-full items-center justify-center overflow-hidden py-2">
        <Satin eager />
        <Spray corner="tl" eager className="-left-24 -top-24 w-60 sm:-left-20 sm:-top-20 sm:w-80 lg:w-[26rem]" />
        <Pearls className="-right-16 top-4 w-44 rotate-[200deg] sm:right-[4%] sm:top-[8%] sm:w-56" />
        <Pearls className="bottom-[6%] left-[5%] hidden w-56 md:block" />

        {/* Laid out in a 794 x 992 space; children size themselves in cqw. */}
        <div className="relative aspect-[794/992] shrink-0 [container-type:inline-size] [width:max(28.5rem,min(138vw,calc((100svh-1rem)*0.8),46rem))]">
          <motion.div {...envelope} className="absolute left-0 top-[1%] w-full">
            <Image src={art.envelopeBack} alt="" sizes="(min-width: 640px) 736px, 140vw" loading="eager" className="h-auto w-full" />
          </motion.div>

          {/* Clipped at the envelope's foot, so the card can wait inside it */}
          <div className="absolute inset-0 [clip-path:inset(-50%_-20%_9%_-20%)]">
            <motion.div
              className="absolute left-[11.4%] top-[0.8%] aspect-[1230/1700] w-[77.5%]"
              initial={{ y: "42%", opacity: 0 }}
              animate={opening ? { y: "-1%", scale: 1.1, opacity: 1 } : { y: "0%", scale: 1, opacity: 1 }}
              transition={opening ? settle(1.7, 0.15) : { ...settle(2, 0.5), opacity: { duration: 0.4, delay: 0.3 } }}
            >
              {card ? <Image src={card} alt="" fill sizes="(min-width: 640px) 570px, 110vw" loading="eager" /> : <PaperCard crest={crest} />}
              <CardText guestName={guestName} />
            </motion.div>
          </div>

          <motion.div {...envelope} className="absolute left-0 top-[1%] w-full">
            <Image src={art.envelopeFront} alt="" sizes="(min-width: 640px) 736px, 140vw" loading="eager" className="h-auto w-full" />
            <WaxSeal className="absolute left-[41%] top-[74.5%] w-[18.5%]" />
            <div className="absolute inset-x-0 top-[93%] flex justify-center">
              <Button onClick={open}>{t(ui.openInvitation)}</Button>
            </div>
          </motion.div>
        </div>

        <Spray corner="br" eager className="-bottom-28 -right-28 w-60 sm:-bottom-24 sm:-right-20 sm:w-80 lg:w-[26rem]" />
        <div className={`absolute right-3 top-3 bg-ivory/85 px-1 transition-opacity duration-500 ${opening ? "opacity-0" : ""}`}>
          <LanguageToggle />
        </div>
      </div>
    </motion.section>
  );
}

/** Card stock with the template's own frame, and flowers over two corners. */
function PaperCard({ crest }: { crest?: StaticImageData }) {
  return (
    <div className="paper absolute inset-x-[6%] inset-y-[3.5%] bg-ivory shadow-paper">
      <Frame className="inset-[2.2cqw]" corner="size-20 sm:size-28" />
      {crest && <Image src={crest} alt="" sizes="260px" loading="eager" className="absolute left-1/2 top-[3.7cqw] h-auto w-[29cqw] -translate-x-1/2" />}
      <Spray corner="tl" eager className="-left-[9cqw] -top-[8cqw] w-[31cqw]" />
      <Spray corner="tr" eager className="-right-[9cqw] -top-[8cqw] w-[31cqw]" />
    </div>
  );
}

function CardText({ guestName }: { guestName: string | null }) {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const venue = wedding.venues[0];
  const caps = "font-caps uppercase leading-[1.5]";
  return (
    <div className="absolute inset-x-[19%] top-[19%] flex flex-col items-center text-center text-bronze [--fine:max(0.6875rem,1.95cqw)]">
      <p className={`${caps} text-[length:var(--fine)] tracking-[0.02em]`}>{t(ui.together)}</p>
      <h1 className="names mt-[1.6cqw] [--names:9cqw] !leading-[1.02] lang-card-names">
        <span className="block">{t(wedding.groom.name)}</span>
        <span className="block text-[0.52em] text-gold-dark">&amp;</span>
        <span className="block">{t(wedding.bride.name)}</span>
      </h1>
      <div className={`${caps} mt-[2.2cqw] text-[length:var(--fine)] font-semibold`}>
        {guestName ? (
          <>
            <p>{t(ui.requestCompanyOf)}</p>
            <p className="font-display text-[length:max(1.0625rem,3.4cqw)] normal-case leading-tight text-ink lang-card-guest">{guestName}</p>
          </>
        ) : (
          <p>{t(ui.requestCompany)}</p>
        )}
        <p>{t(ui.atCelebration)}</p>
      </div>
      <p className={`${caps} mt-[2cqw] text-[length:max(0.75rem,2.5cqw)] lang-card-line`}>{formatDate(wedding.date, locale)}</p>
      <p className={`${caps} text-[length:max(0.75rem,2.1cqw)] lang-card-line`}>{formatTime(wedding.date, locale)}</p>
      {venue && <p className={`${caps} mt-[1.6cqw] max-w-[34cqw] text-[length:max(0.8125rem,2.5cqw)] font-semibold !leading-[1.25] lang-card-line`}>{t(venue.name)}</p>}
      {venue && <p className={`${caps} text-[length:var(--fine)]`}>{t(venue.city)}</p>}
      <Divider className="mt-[1cqw] !w-[27cqw]" />
    </div>
  );
}
