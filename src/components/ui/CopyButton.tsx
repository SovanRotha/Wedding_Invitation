"use client";

import { Check, Copy } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi } from "@/site/SiteProvider";
import { useCopy } from "@/lib/useCopy";

/** A quiet text link that copies `value` and confirms it did. */
export function CopyButton({ value, label, className = "" }: { value: string; label: string; className?: string }) {
  const { t } = useLanguage();
  const ui = useUi();
  const [state, copy] = useCopy();
  const Icon = state === "copied" ? Check : Copy;
  return (
    <button
      type="button"
      onClick={() => copy(value)}
      className={`inline-flex min-h-11 items-center gap-2.5 border-b border-transparent text-base text-ink transition-colors duration-300 hover:border-gold ${className}`}
    >
      <Icon className="size-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
      <span aria-live="polite">{state === "copied" ? t(ui.copied) : state === "failed" ? t(ui.copyFailed) : label}</span>
    </button>
  );
}
