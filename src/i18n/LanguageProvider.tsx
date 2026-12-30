"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readStored, writeStored } from "@/lib/storage";
import type { Locale, Text } from "@/lib/types";

interface Language {
  locale: Locale;
  /** The languages switched on in the dashboard. */
  languages: Locale[];
  setLocale: (locale: Locale) => void;
  /** Falls back to the other language where a translation is missing. */
  t: (text: Text) => string;
}

const LanguageContext = createContext<Language | null>(null);
const KEY = "wedding.locale";

export function LanguageProvider({ languages, initial, children }: { languages: Locale[]; initial: Locale; children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initial);

  // ?lang=km in a shared link wins over the visitor's last choice.
  useEffect(() => {
    const preferred = new URLSearchParams(location.search).get("lang") ?? readStored<string>(KEY);
    const known = languages.find((language) => language === preferred);
    if (known) setLocaleState(known);
  }, [languages]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeStored(KEY, next);
  }, []);

  const value = useMemo(
    () => ({ locale, languages, setLocale, t: (text: Text) => text[locale] || text.en || text.km }),
    [locale, languages, setLocale],
  );
  return (
    <LanguageContext.Provider value={value}>
      {/* The server cannot change <html lang>, so Khmer typography also works from here. */}
      <div lang={locale} className="contents">
        {children}
      </div>
    </LanguageContext.Provider>
  );
}

export function useLanguage(): Language {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
