"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { settle } from "@/lib/motion";
import type { Locale } from "@/lib/types";

const options: { locale: Locale; label: string; name: string }[] = [
  { locale: "en", label: "EN", name: "English" },
  { locale: "km", label: "ខ្មែរ", name: "ភាសាខ្មែរ" },
];

export function LanguageToggle() {
  const { locale, languages, setLocale } = useLanguage();
  const id = useId();
  if (languages.length < 2) return null;
  return (
    <div
      role="group"
      aria-label="Language / ភាសា"
      className="grid h-11 auto-cols-fr grid-flow-col rounded-full border border-gold bg-ivory p-[3px] shadow-[inset_0_0_0_2px_var(--color-ivory),inset_0_0_0_3px_color-mix(in_oklab,var(--color-gold)_35%,transparent),0_3px_12px_rgb(0_0_0/0.18)]"
    >
      {options.filter((o) => languages.includes(o.locale)).map((o) => {
        const chosen = locale === o.locale;
        return (
          <button
            key={o.locale}
            type="button"
            lang={o.locale}
            aria-label={o.name}
            aria-pressed={chosen}
            onClick={() => setLocale(o.locale)}
            // The pseudo-element makes the whole height of the capsule tappable.
            className={`relative flex min-w-14 items-center justify-center rounded-full px-3 text-[0.9375rem] leading-none transition-colors duration-500 after:absolute after:-inset-y-1 after:inset-x-0 ${o.locale === "en" ? "font-caps tracking-[0.08em]" : "font-body"} ${chosen ? "text-ink" : "text-ink/70 hover:text-ink"}`}
          >
            {chosen && (
              <motion.span
                layoutId={id}
                transition={settle(0.7)}
                className="absolute inset-0 rounded-full bg-[linear-gradient(color-mix(in_oklab,var(--color-gold)_55%,white),var(--color-gold)_60%,color-mix(in_oklab,var(--color-gold)_88%,black))] shadow-[inset_0_1px_0_rgb(255_255_255/0.6),inset_0_0_0_1px_rgb(255_255_255/0.18),0_1px_4px_rgb(0_0_0/0.3)]"
              />
            )}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
