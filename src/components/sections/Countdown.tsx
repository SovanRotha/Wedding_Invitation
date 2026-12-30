"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Pearls, Satin, Spray } from "@/components/ornaments/Botanicals";
import { Divider } from "@/components/ornaments/Ornaments";
import { Reveal } from "@/components/ui/Reveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useTemplate, useUi, useWedding } from "@/site/SiteProvider";
import { digits, formatDate } from "@/lib/format";
import { settle } from "@/lib/motion";

/** Whole seconds left, or null until the browser's clock is known. */
function useSecondsLeft(until: string | null): number | null {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!until) return;
    const target = new Date(until).getTime();
    const tick = () => setLeft(Math.max(0, Math.ceil((target - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [until]);
  return left;
}

export function Countdown() {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const { dark, backdrop } = useTemplate();
  const scene = "skyline" in backdrop && !wedding.appearance.background;
  const left = useSecondsLeft(wedding.date);
  const done = left === 0;
  const units = [
    { label: ui.days, value: left && Math.floor(left / 86400) },
    { label: ui.hours, value: left && Math.floor(left / 3600) % 24 },
    { label: ui.minutes, value: left && Math.floor(left / 60) % 60 },
    { label: ui.seconds, value: left && left % 60 },
  ];

  return (
    <section aria-labelledby="countdown-title" className={`relative flex flex-col items-center overflow-hidden bg-cream pt-24 text-center ${scene ? "pb-72 sm:pt-28 sm:pb-[max(18rem,25vw)]" : "pb-44 sm:py-36"} ${dark ? "on-dark" : ""}`}>
      <Satin />
      {!scene && <div className={`absolute inset-0 ${dark ? "bg-[radial-gradient(70%_70%_at_50%_45%,rgb(0_0_0/.45),transparent)]" : "bg-[radial-gradient(60%_60%_at_50%_45%,rgb(255_251_243/.8),transparent)]"}`} />}
      {!scene && <Spray corner="bl" className="-bottom-14 -left-16 w-52 sm:w-80 lg:w-[25rem]" />}
      <Pearls className="-right-6 bottom-2 w-44 sm:right-[5%] sm:w-56" />
      <Reveal className="gutter relative w-full">
        <h2 id="countdown-title" className="lang-title">
          {t(done ? ui.celebrateTitle : ui.countdownTitle)}
        </h2>
        {done ? (
          <>
            <Divider className="mx-auto mt-6" />
            <p className="mx-auto mt-6 max-w-lg font-display text-2xl leading-relaxed">{t(ui.celebrateBody)}</p>
          </>
        ) : (
          <>
            <p className="mt-3 font-display text-xl sm:text-2xl">{formatDate(wedding.date, locale)}</p>
            <div role="timer" aria-live="off" className="mx-auto mt-12 grid max-w-md grid-cols-2 gap-y-8 sm:max-w-4xl sm:grid-cols-4">
              {units.map(({ label, value }, i) => (
                <div key={label.en} className={`px-2 ${i % 2 ? "border-l border-gold" : ""} ${i === 2 ? "sm:border-l sm:border-gold" : ""}`}>
                  <Digits value={value === null ? "––" : digits(String(value).padStart(2, "0"), locale)} />
                  <p className="mt-2 text-base text-ink">{t(label)}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </Reveal>
    </section>
  );
}

function Digits({ value }: { value: string }) {
  return (
    <div className="font-display text-[clamp(4rem,19vw,5.5rem)] lg:text-[7.5rem] font-light leading-none text-bronze lining-nums tabular-nums lang-digits">
      <span className="sr-only">{value}</span>
      <span aria-hidden="true" className="inline-flex">
        {value.split("").map((digit, i) => (
          // Keyed from the right so the units column stays put when days drop a digit.
          <span key={value.length - i} className="relative inline-flex w-[0.52em] justify-center overflow-hidden lang-digit">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={digit} initial={{ y: "70%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "-70%", opacity: 0 }} transition={settle(0.7)}>
                {digit}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </span>
    </div>
  );
}
