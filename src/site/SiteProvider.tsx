"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { OrnamentContext } from "@/components/ornaments/Ornaments";
import { ui as defaults, withTexts } from "@/i18n/ui";
import type { OnlineSite } from "@/lib/types";
import { templateOf } from "./templates";

interface SiteContext extends OnlineSite {
  ui: typeof defaults;
  /** True in the dashboard's preview: nothing a visitor does is saved. */
  preview: boolean;
}

const Context = createContext<SiteContext | null>(null);

export function SiteProvider({ site, preview = false, children }: { site: OnlineSite; preview?: boolean; children: ReactNode }) {
  const value = useMemo(() => ({ ...site, preview, ui: withTexts(site.content.texts) }), [site, preview]);
  return (
    <Context.Provider value={value}>
      <LanguageProvider languages={site.settings.languages} initial={site.settings.defaultLanguage}>
        <OrnamentContext value={templateOf(site.content.appearance.template).ornament}>{children}</OrnamentContext>
      </LanguageProvider>
    </Context.Provider>
  );
}

export function useSite(): SiteContext {
  const context = useContext(Context);
  if (!context) throw new Error("useSite must be used inside SiteProvider");
  return context;
}

/** The published wedding: names, dates, photographs, everything administrators edit. */
export const useWedding = () => useSite().content;

/** Interface texts, with any rewording from the dashboard applied. */
export const useUi = () => useSite().ui;

/** The chosen template. Satin replaced by the couple's own background is treated as light. */
export function useTemplate() {
  const { template, background } = useWedding().appearance;
  const chosen = templateOf(template);
  return { ...chosen, dark: Boolean(chosen.dark) && !background };
}
