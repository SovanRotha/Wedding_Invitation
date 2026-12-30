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
    <div role="group" aria-label="Language / ភាសា" className="flex items-center text-[0.9375rem]">
      {options.filter((o) => languages.includes(o.locale)).map((o) => (
        <button
          key={o.locale}
          type="button"
          lang={o.locale}
          aria-label={o.name}
          aria-pressed={locale === o.locale}
          onClick={() => setLocale(o.locale)}
          className={`relative flex h-11 min-w-11 items-center justify-center px-2 transition-colors ${locale === o.locale ? "text-ink" : "text-taupe hover:text-ink"}`}
        >
          {o.label}
          {locale === o.locale && <motion.span layoutId={id} transition={settle(0.6)} className="absolute inset-x-2 bottom-1.5 h-px bg-gold-dark" />}
        </button>
      ))}
    </div>
  );
}
