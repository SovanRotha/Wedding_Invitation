"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readStored, writeStored } from "@/lib/storage";
import type { Locale, Text } from "@/lib/types";

interface Language {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (text: Text) => string;
}

const LanguageContext = createContext<Language | null>(null);
const KEY = "wedding.locale";
const isLocale = (value: unknown): value is Locale => value === "en" || value === "km";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  // ?lang=km in a shared link wins over the visitor's last choice.
  useEffect(() => {
    const preferred = new URLSearchParams(location.search).get("lang") ?? readStored(KEY);
    if (isLocale(preferred)) setLocaleState(preferred);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    writeStored(KEY, next);
  }, []);

  const value = useMemo(() => ({ locale, setLocale, t: (text: Text) => text[locale] }), [locale, setLocale]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): Language {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
