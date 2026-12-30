"use client";

import { useState } from "react";

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const label = (day: string) => dayLabel.format(new Date(day));

/** A round number at or above the tallest bar, with an even half. */
function ceiling(max: number): number {
  if (max <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(max));
  return [1, 2, 4, 5, 6, 8, 10].map((n) => n * power).find((n) => n >= max && n % 2 === 0) ?? 10 * power;
}

export function VisitsChart({ days }: { days: { day: string; total: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const top = ceiling(Math.max(...days.map((d) => d.total)));
  const shown = active === null ? null : days[active];
  return (
    <figure>
      <div className="relative ml-9 h-52" onPointerLeave={() => setActive(null)}>
        {[top, top / 2, 0].map((tick) => (
          <div key={tick} aria-hidden="true" className="absolute inset-x-0 border-t border-ink/12" style={{ bottom: `${(tick / top) * 100}%` }}>
            <span className="absolute -left-9 -top-2.5 w-7 text-right text-sm tabular-nums leading-5 text-ink/65">{tick.toLocaleString("en")}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex">
          {days.map((d, i) => (
            <div
              key={d.day}
              tabIndex={0}
              role="img"
              aria-label={`${label(d.day)}: ${d.total} visits`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="flex h-full flex-1 items-end justify-center px-px outline-none"
            >
              <div className={`w-full max-w-6 rounded-t-[4px] transition-colors ${active === i ? "bg-bronze" : "bg-[#a87c1f]"}`} style={{ height: `${(d.total / top) * 100}%` }} />
            </div>
          ))}
        </div>
        {shown && active !== null && (
          <div aria-hidden="true" className="pointer-events-none absolute -top-2 z-10 whitespace-nowrap bg-ink px-3 py-1.5 text-sm text-ivory" style={active < days.length / 2 ? { left: `${(active / days.length) * 100}%` } : { right: `${((days.length - 1 - active) / days.length) * 100}%` }}>
            {label(shown.day)}: {shown.total} {shown.total === 1 ? "visit" : "visits"}
          </div>
        )}
      </div>
      <div aria-hidden="true" className="ml-9 mt-2 flex justify-between text-sm text-ink/65">
        <span>{label(days[0].day)}</span>
        <span>{label(days[Math.floor(days.length / 2)].day)}</span>
        <span>Today</span>
      </div>
    </figure>
  );
}

export interface Part {
  name: string;
  value: number;
  color: string;
}

/** One whole in parts, with every number written out beside its colour. */
export function PartsBar({ parts, label: title }: { parts: Part[]; label: string }) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <figure>
      <div role="img" aria-label={`${title}: ${parts.map((p) => `${p.name} ${p.value}`).join(", ")}`} className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-ink/8">
        {parts.filter((p) => p.value).map((p) => (
          <span key={p.name} title={`${p.name}: ${p.value} (${Math.round((p.value / total) * 100)}%)`} style={{ flexGrow: p.value, background: p.color }} />
        ))}
      </div>
      <figcaption className="mt-5">
        <ul>
          {parts.map((p) => (
            <li key={p.name} className="flex items-center gap-3 border-t border-gold/30 py-2.5">
              <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: p.color }} />
              <span className="flex-1">{p.name}</span>
              <span className="tabular-nums">{p.value}</span>
              <span className="w-12 text-right text-sm tabular-nums text-ink/65">{total ? Math.round((p.value / total) * 100) : 0}%</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
