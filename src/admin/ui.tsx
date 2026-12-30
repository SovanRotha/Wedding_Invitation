"use client";

import { ChevronLeft, ChevronRight, CircleAlert, LoaderCircle, Search, X, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { createPortal } from "react-dom";
import type { DraftText } from "./types";

/* ---------- Buttons ---------- */

const variants = {
  gold: "bg-gold text-ink hover:bg-[color-mix(in_oklab,var(--color-gold)_82%,white)]",
  line: "border border-gold-dark/50 bg-white text-ink hover:border-gold-dark hover:bg-gold/10",
  quiet: "text-bronze hover:bg-gold/15",
  danger: "bg-[#8a3224] text-white hover:bg-[#742818]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof variants;
  icon?: LucideIcon;
  busy?: boolean;
}

export const buttonClass = (variant: keyof typeof variants = "gold") =>
  `inline-flex min-h-11 items-center justify-center gap-2.5 whitespace-nowrap px-5 text-base transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]}`;

export function Button({ variant = "gold", icon: Icon, busy, disabled, className = "", children, type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || busy} aria-busy={busy || undefined} className={`${buttonClass(variant)} ${className}`} {...props}>
      {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : Icon && <Icon className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function IconButton({ label, icon: Icon, className = "", ...props }: { label: string; icon: LucideIcon } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={label} title={label} className={`grid size-11 shrink-0 place-items-center text-bronze transition-colors hover:bg-gold/15 disabled:cursor-default disabled:opacity-30 ${className}`} {...props}>
      <Icon className="size-[1.15rem]" strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}

/* ---------- Layout ---------- */

export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <div className="max-w-2xl">
        <h1 className="text-4xl leading-tight sm:text-[2.75rem]">{title}</h1>
        {intro && <p className="mt-2 text-ink/75">{intro}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}

export function Card({ title, hint, actions, children, className = "" }: { title?: string; hint?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`mb-6 border border-gold/35 bg-white p-5 sm:p-7 ${className}`}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-2xl leading-tight">{title}</h2>}
            {hint && <p className="mt-1 max-w-xl text-[0.9375rem] leading-relaxed text-ink/70">{hint}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

/** Keeps the save button in reach on long forms. */
export function SaveBar({ dirty, saving, onSave, label = "Save draft", children }: { dirty: boolean; saving: boolean; onSave: () => void; label?: string; children?: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-4 border-t border-gold/40 bg-ivory/95 px-4 py-3 sm:-mx-8 sm:px-8 lg:-mx-10 lg:px-10">
      {children}
      <p role="status" className="mr-auto text-[0.9375rem] text-ink/70">
        {dirty ? "You have unsaved changes." : ""}
      </p>
      <Button onClick={onSave} busy={saving} disabled={!dirty}>
        {label}
      </Button>
    </div>
  );
}

/* ---------- Fields ---------- */

const control = "w-full min-h-11 border bg-white px-3 py-2 text-base text-ink transition-colors placeholder:text-taupe/80 focus:border-gold-dark focus:outline-2 focus:outline-offset-0 focus:outline-gold/50 disabled:bg-ivory disabled:text-ink/50";
const border = (error?: string) => (error ? "border-[#9b3d2e]" : "border-gold-dark/40");

interface FieldProps {
  label: string;
  hint?: ReactNode;
  error?: string;
}

function Wrap({ id, label, hint, error, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] text-ink/85">
        {label}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm leading-relaxed text-ink/65">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-[#8a3224]">{error}</p>}
    </div>
  );
}
const described = (id: string, hint?: ReactNode, error?: string) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
});

export function TextField({ label, hint, error, className = "", ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <input id={id} className={`${control} ${border(error)} ${className}`} {...described(id, hint, error)} {...props} />
    </Wrap>
  );
}

export function TextArea({ label, hint, error, className = "", ...props }: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <textarea id={id} rows={4} className={`${control} ${border(error)} ${className}`} {...described(id, hint, error)} {...props} />
    </Wrap>
  );
}

export function Select({ label, hint, error, children, className = "", ...props }: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <select id={id} className={`${control} ${border(error)} ${className}`} {...described(id, hint, error)} {...props}>
        {children}
      </select>
    </Wrap>
  );
}

/** English and Khmer side by side. */
export function BilingualField({ label, hint, value, onChange, errors, rows, maxLength, placeholder }: {
  label: string;
  hint?: ReactNode;
  value: DraftText | undefined;
  onChange: (value: { en: string; km: string }) => void;
  /** Reads the message for "en" or "km". */
  errors?: (language: "en" | "km") => string | undefined;
  rows?: number;
  maxLength?: number;
  placeholder?: { en: string; km: string };
}) {
  const current = { en: value?.en ?? "", km: value?.km ?? "" };
  const Field = (rows ? TextArea : TextField) as typeof TextArea;
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        {(["en", "km"] as const).map((language) => (
          <Field
            key={language}
            label={`${label} · ${language === "en" ? "English" : "ខ្មែរ"}`}
            lang={language}
            rows={rows}
            maxLength={maxLength}
            placeholder={placeholder?.[language]}
            value={current[language]}
            error={errors?.(language)}
            onChange={(e) => onChange({ ...current, [language]: e.target.value })}
          />
        ))}
      </div>
      {hint && <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{hint}</p>}
    </fieldset>
  );
}

export function Toggle({ label, hint, checked, onChange, disabled, hideLabel }: { label: string; hint?: string; checked: boolean; onChange: (checked: boolean) => void; disabled?: boolean; hideLabel?: boolean }) {
  return (
    <label className={`flex min-h-11 items-center gap-4 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
      <span className="relative inline-flex shrink-0">
        <input type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-taupe/45 transition-colors duration-300 peer-checked:bg-gold-dark peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-dark" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 peer-checked:translate-x-5" />
      </span>
      <span className={hideLabel ? "sr-only" : ""}>
        {label}
        {hint && <span className="block text-sm leading-relaxed text-ink/65">{hint}</span>}
      </span>
    </label>
  );
}

export function SearchField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="relative min-w-52 flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-taupe" strokeWidth={1.5} aria-hidden="true" />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${control} ${border()} pl-10`} />
    </div>
  );
}

export function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [value: string, label: string][] }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${control} ${border()} !w-auto`}>
      {options.map(([key, name]) => (
        <option key={key} value={key}>
          {name}
        </option>
      ))}
    </select>
  );
}

/* ---------- Status ---------- */

const tones = {
  gold: "bg-gold/20 text-bronze",
  red: "bg-[#f6e3de] text-[#8a3224]",
  gray: "bg-ink/8 text-ink/75",
};
export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 text-sm ${tones[tone]}`}>{children}</span>;
}

export function Loading({ rows = 4, label = "Loading" }: { rows?: number; label?: string }) {
  return (
    <div role="status" aria-label={label} className="flex flex-col gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-16 animate-shimmer bg-cream" />
      ))}
    </div>
  );
}

export function Failed({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 border border-gold/35 bg-white px-6 py-14 text-center">
      <CircleAlert className="size-7 text-[#8a3224]" strokeWidth={1.25} aria-hidden="true" />
      <p className="font-display text-xl">{message}</p>
      <Button variant="line" onClick={retry}>
        Try again
      </Button>
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 border border-dashed border-gold-dark/40 px-6 py-14 text-center">
      <p className="font-display text-2xl italic">{title}</p>
      {children}
    </div>
  );
}

/* ---------- Dialog ---------- */

const sizes = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-6xl" };

/** A native modal: focus is trapped and restored by the browser. */
export function Dialog({ open, onClose, title, size = "md", children }: { open: boolean; onClose: () => void; title: string; size?: keyof typeof sizes; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!open || !el) return;
    el.showModal();
    return () => el.close();
  }, [open]);

  if (!open) return null;
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        // The owner decides, so unsaved work can be protected. File pickers also send "cancel" upwards.
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      className={`m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1.5rem)] overflow-y-auto bg-ivory text-ink shadow-paper backdrop:!bg-ink/50 ${sizes[size]}`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-gold/40 bg-ivory py-3 pl-5 pr-3 sm:pl-7">
        <h2 id={id} className="text-2xl leading-tight">
          {title}
        </h2>
        <IconButton label="Close" icon={X} onClick={onClose} />
      </div>
      <div className="p-5 sm:p-7">{children}</div>
    </dialog>,
    document.body,
  );
}

/* ---------- Tables ---------- */

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

/** A table on wide screens; a labelled card per row on phones. */
export function DataTable<T extends { id: number }>({ caption, columns, rows, actions }: { caption: string; columns: Column<T>[]; rows: T[]; actions?: (row: T) => ReactNode }) {
  return (
    <div className="border border-gold/35 bg-white">
      <table className="block w-full text-left text-base md:table">
        <caption className="sr-only">{caption}</caption>
        <thead className="hidden md:table-header-group">
          <tr className="border-b border-gold/40 bg-cream/60">
            {columns.map((c) => (
              <th key={c.header} scope="col" className="px-4 py-3 text-sm font-normal text-ink/75 first:pl-6">
                {c.header}
              </th>
            ))}
            {actions && (
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="block md:table-row-group">
          {rows.map((row) => (
            <tr key={row.id} className="block border-b border-gold/25 px-5 py-4 last:border-b-0 md:table-row md:p-0">
              {columns.map((c, i) => (
                <td key={c.header} className={`flex justify-between gap-6 py-1 align-top leading-relaxed md:table-cell md:px-4 md:py-3.5 md:first:pl-6 ${i === 0 ? "font-display text-xl md:text-lg" : ""} ${c.className ?? ""}`}>
                  {i > 0 && <span className="shrink-0 text-sm text-ink/65 md:hidden">{c.header}</span>}
                  <div className={i > 0 ? "min-w-0 text-right [overflow-wrap:anywhere] md:text-left" : "min-w-0 [overflow-wrap:anywhere]"}>{c.cell(row)}</div>
                </td>
              ))}
              {actions && (
                <td className="block pt-2 md:table-cell md:w-px md:px-3 md:py-1.5">
                  <div className="flex justify-end">{actions(row)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pagination({ page, last, total, onChange }: { page: number; last: number; total: number; onChange: (page: number) => void }) {
  if (last <= 1) return <p className="mt-4 text-[0.9375rem] text-ink/70">{total} in total</p>;
  return (
    <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-4 text-[0.9375rem] text-ink/75">
      <p>
        Page {page} of {last} · {total} in total
      </p>
      <div className="flex">
        <IconButton label="Previous page" icon={ChevronLeft} disabled={page <= 1} onClick={() => onChange(page - 1)} />
        <IconButton label="Next page" icon={ChevronRight} disabled={page >= last} onClick={() => onChange(page + 1)} />
      </div>
    </nav>
  );
}
