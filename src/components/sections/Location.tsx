"use client";

import { MapPin } from "lucide-react";
import { CopyButton } from "@/components/ui/CopyButton";
import { LinkButton } from "@/components/ui/Button";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { Reveal, RevealImage } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLanguage } from "@/i18n/LanguageProvider";
import { directionsUrl, embedUrl, mapQuery } from "@/lib/maps";
import type { Venue } from "@/lib/types";
import { useUi, useWedding } from "@/site/SiteProvider";

export function Location() {
  const { t } = useLanguage();
  const ui = useUi();
  const { venues } = useWedding();

  return (
    <section id="location" aria-labelledby="location-title" className="pb-20 pt-8 sm:pb-28">
      <div className="gutter">
        <SectionHeading id="location-title" title={t(ui.locationTitle)} />
      </div>
      <div className="mt-14 flex flex-col gap-24 lg:mt-20">
        {venues.map((venue) => (
          <VenueDetails key={venue.id} venue={venue} />
        ))}
      </div>
    </section>
  );
}

function VenueDetails({ venue }: { venue: Venue }) {
  const { t, locale } = useLanguage();
  const ui = useUi();
  const [lead, ...rest] = venue.photos;
  const address = [t(venue.name), t(venue.address)].filter(Boolean).join(", ");

  return (
    <div className={`mx-auto grid w-full max-w-7xl gap-10 px-6 sm:px-10 lg:gap-14 ${lead ? "lg:grid-cols-[5fr_7fr]" : ""}`}>
      {lead && (
        <RevealImage className="aspect-[4/5] w-full bg-cream">
          <PhotoImage photo={lead} alt={t(lead.alt)} sizes="(min-width: 1024px) 480px, 90vw" className="grade size-full object-cover" />
        </RevealImage>
      )}
      <div className="flex flex-col">
        <Reveal>
          <h3 className="text-4xl leading-tight sm:text-5xl lang-h3">{t(venue.name)}</h3>
          {t(venue.hall) && <p className="mt-3 font-display text-xl">{t(venue.hall)}</p>}
          <address className="mt-1 whitespace-pre-line not-italic text-ink/85">{t(venue.address)}</address>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
            <LinkButton variant="gold" href={directionsUrl(venue)}>
              <MapPin className="size-4" strokeWidth={1.5} aria-hidden="true" />
              {t(ui.directions)}
            </LinkButton>
            <CopyButton value={address} label={t(ui.copyAddress)} />
          </div>
        </Reveal>
        <Reveal delay={0.1} className="mt-9 flex min-h-80 flex-1 border border-gold p-1.5">
          <iframe
            title={`${t(ui.mapTitle)}: ${t(venue.name)}`}
            src={embedUrl(mapQuery(venue), locale)}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="min-h-80 w-full flex-1 border-0 bg-cream sepia-[.15] saturate-[.65]"
          />
        </Reveal>
      </div>
      {rest.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:col-span-full">
          {rest.map((photo, i) => (
            <li key={photo.id} className="max-sm:first:col-span-2">
              <RevealImage delay={(i % 3) * 0.1} className="aspect-[3/2] bg-cream">
                <PhotoImage photo={photo} alt={t(photo.alt)} sizes="(min-width: 640px) 400px, 90vw" className="grade size-full object-cover" />
              </RevealImage>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
