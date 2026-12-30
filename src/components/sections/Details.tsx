"use client";

import { CalendarPlus, MapPin } from "lucide-react";
import { useEffect, useRef } from "react";
import { Divider, Frame } from "@/components/ornaments/Ornaments";
import { Spray } from "@/components/ornaments/Botanicals";
import { LinkButton } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi, useWedding } from "@/site/SiteProvider";
import { downloadIcs, googleCalendarUrl } from "@/lib/calendar";
import { formatDate, formatTime } from "@/lib/format";
import { directionsUrl } from "@/lib/maps";
import type { Venue, WeddingEvent } from "@/lib/types";

export function Details() {
  const { t, locale } = useLanguage();
  const ui = useUi();
  const { venues, events, schedule, dressCode, additionalInfo } = useWedding();
  const hasDressCode = Boolean(t(dressCode.title) || t(dressCode.note) || dressCode.swatches.length);
  const hasAside = hasDressCode || Boolean(t(additionalInfo));

  return (
    <section id="details" aria-labelledby="details-title" className="paper relative overflow-hidden bg-cream py-20 sm:py-28">
      <div className="gutter">
        <SectionHeading id="details-title" title={t(ui.detailsTitle)} intro={t(ui.detailsIntro)} />
      </div>

      {/* One folded card: ceremony on the left leaf, reception on the right */}
      {events.length > 0 && <div className={`relative mx-auto mt-14 px-4 sm:px-8 lg:mt-20 ${events.length > 1 ? "max-w-6xl" : "max-w-3xl"}`}>
        <Reveal className="relative bg-white shadow-paper">
          <Frame className="inset-3 sm:inset-4" />
          <div className={`relative grid ${events.length > 1 ? "lg:grid-cols-2" : ""}`}>
            {events.map((event, i) => {
              const venue = venues.find((v) => v.id === event.venueId);
              const fold = i % 2
                ? "lg:border-l lg:bg-[linear-gradient(90deg,rgb(51_41_31/.06),transparent_9%)]"
                : events.length > 1 && "lg:bg-[linear-gradient(270deg,rgb(51_41_31/.04),transparent_7%)]";
              return (
                <article
                  key={event.id}
                  className={`flex flex-col items-center border-gold/30 px-9 py-16 text-center sm:px-16 lg:py-24 ${i ? "border-t" : ""} ${i === 1 ? "lg:border-t-0" : ""} ${fold || ""}`}
                >
                  <h3 className="text-[2.25rem] italic leading-tight sm:text-5xl lang-h3">{t(event.title)}</h3>
                  <p className="mt-7 font-display text-[2rem] leading-tight text-bronze">{formatTime(event.start, locale)}</p>
                  <p className="mt-1 font-display text-xl">{formatDate(event.start, locale)}</p>
                  {venue && <p className="mt-7 font-display text-2xl leading-snug">{t(venue.name)}</p>}
                  <p className="text-ink/85">{t(event.hall)}</p>
                  {venue && <p className="mt-2 max-w-xs text-base leading-relaxed text-ink/85">{t(venue.address)}</p>}
                  <p className="mb-9 mt-6 max-w-sm whitespace-pre-line text-base leading-relaxed text-ink/85">{t(event.note)}</p>
                  <div className="mt-auto flex flex-col items-center gap-3">
                    {venue && (
                      <LinkButton href={directionsUrl(venue)}>
                        <MapPin className="size-4" strokeWidth={1.5} aria-hidden="true" />
                        {t(ui.directions)}
                      </LinkButton>
                    )}
                    <CalendarMenu event={event} venue={venue} />
                  </div>
                </article>
              );
            })}
          </div>
          <Spray corner="tl" className="-left-9 -top-11 w-32 sm:-left-14 sm:-top-14 sm:w-60" />
          <Spray corner="br" className="-bottom-11 -right-9 w-32 sm:-bottom-14 sm:-right-14 sm:w-60" />
        </Reveal>
      </div>}

      <div className={`gutter mx-auto mt-24 grid max-w-6xl gap-20 lg:gap-24 ${schedule.length && hasAside ? "lg:grid-cols-[1.5fr_1fr]" : "justify-center"}`}>
        {schedule.length > 0 && <div>
          <Reveal>
            <h3 className="text-4xl leading-tight sm:text-5xl lang-h3">{t(ui.scheduleTitle)}</h3>
          </Reveal>
          <ol className="mt-8">
            {schedule.map((item, i) => (
              <li key={item.id}>
                <Reveal delay={(i % 3) * 0.06} className="grid grid-cols-[6.5rem_1fr] items-baseline gap-x-5 border-t border-gold/45 py-5 sm:grid-cols-[11rem_1fr] lang-schedule">
                  <time dateTime={item.time} className="font-display text-2xl text-bronze sm:text-[1.75rem]">
                    {formatTime(item.time, locale)}
                  </time>
                  <div>
                    <p className="font-display text-2xl leading-tight sm:text-[1.75rem]">{t(item.title)}</p>
                    <p className="mt-1 text-base text-ink/85">{t(item.note)}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>}
        {hasAside && (
          <Reveal className="flex flex-col items-center self-center text-center">
            {hasDressCode && (
              <>
                <h3 className="text-4xl leading-tight sm:text-5xl lang-h3">{t(ui.dressCode)}</h3>
                <Divider className="mt-5" />
                <p className="mt-6 font-display text-2xl italic leading-snug">{t(dressCode.title)}</p>
                {dressCode.swatches.length > 0 && (
                  <ul className="mt-7 flex flex-wrap justify-center gap-6">
                    {dressCode.swatches.map((s, i) => (
                      <li key={i} className="flex flex-col items-center gap-2 text-sm">
                        <span className="size-12 rounded-full shadow-[inset_0_-6px_12px_rgb(51_41_31/.14),0_0_0_4px_#fff,0_0_0_5px_var(--color-gold)]" style={{ background: s.hex }} />
                        <span className="mt-1">{t(s.name)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-7 max-w-sm whitespace-pre-line text-base leading-relaxed text-ink/85">{t(dressCode.note)}</p>
              </>
            )}
            {t(additionalInfo) && (
              <>
                <h3 className={`text-3xl leading-tight sm:text-4xl lang-h3 ${hasDressCode ? "mt-14" : ""}`}>{t(ui.goodToKnow)}</h3>
                <p className="mt-5 max-w-sm whitespace-pre-line text-base leading-relaxed text-ink/85">{t(additionalInfo)}</p>
              </>
            )}
          </Reveal>
        )}
      </div>
    </section>
  );
}

function CalendarMenu({ event, venue }: { event: WeddingEvent; venue?: Venue }) {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const ref = useRef<HTMLDetailsElement>(null);
  const context = {
    couple: `${t(wedding.groom.name)} & ${t(wedding.bride.name)}`,
    place: venue ? [t(venue.name), t(venue.address)].filter(Boolean).join(", ") : t(event.hall),
    locale,
  };
  const close = () => {
    if (ref.current) ref.current.open = false;
  };

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const item = "flex min-h-11 w-full items-center justify-center px-5 text-base transition-colors hover:bg-cream";
  return (
    <details
      ref={ref}
      className="relative"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        close();
        ref.current?.querySelector("summary")?.focus();
      }}
    >
      <summary className="flex min-h-11 list-none items-center gap-2.5 border-b border-transparent transition-colors hover:border-gold [&::-webkit-details-marker]:hidden">
        <CalendarPlus className="size-4 text-bronze" strokeWidth={1.5} aria-hidden="true" />
        {t(ui.addToCalendar)}
      </summary>
      <div className="absolute bottom-full left-1/2 z-10 w-72 -translate-x-1/2 border border-gold bg-white py-2 shadow-paper">
        <a className={item} href={googleCalendarUrl(event, context)} target="_blank" rel="noreferrer" onClick={close}>
          {t(ui.googleCalendar)}
        </a>
        <button
          type="button"
          className={item}
          onClick={() => {
            downloadIcs([event], context);
            close();
          }}
        >
          {t(ui.appleCalendar)}
        </button>
      </div>
    </details>
  );
}
