"use client";

import { MapPin } from "lucide-react";
import Image from "next/image";
import { CopyButton } from "@/components/ui/CopyButton";
import { LinkButton } from "@/components/ui/Button";
import { Reveal, RevealImage } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { wedding } from "@/data/wedding";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ui } from "@/i18n/ui";
import { directionsUrl, embedUrl } from "@/lib/maps";

export function Location() {
  const { t, locale } = useLanguage();
  const { venue, venuePhotos } = wedding;
  const [lead, ...rest] = venuePhotos;

  return (
    <section id="location" aria-labelledby="location-title" className="pb-20 pt-8 sm:pb-28">
      <div className="gutter">
        <SectionHeading id="location-title" title={t(ui.locationTitle)} />
      </div>
      <div className="mx-auto mt-14 grid max-w-7xl gap-10 px-6 sm:px-10 lg:mt-20 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <RevealImage className="aspect-[4/5] w-full bg-cream">
          <Image src={lead.src} alt={t(lead.alt)} placeholder="blur" sizes="(min-width: 1024px) 480px, 90vw" style={{ objectPosition: lead.focus }} className="grade size-full object-cover" />
        </RevealImage>
        <div className="flex flex-col">
          <Reveal>
            <h3 className="text-4xl leading-tight sm:text-5xl lang-h3">{t(venue.name)}</h3>
            <p className="mt-3 font-display text-xl">{t(venue.hall)}</p>
            <address className="mt-1 not-italic text-ink/85">{t(venue.address)}</address>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
              <LinkButton variant="gold" href={directionsUrl(venue.mapQuery)}>
                <MapPin className="size-4" strokeWidth={1.5} aria-hidden="true" />
                {t(ui.directions)}
              </LinkButton>
              <CopyButton value={`${t(venue.name)}, ${t(venue.address)}`} label={t(ui.copyAddress)} />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="mt-9 flex min-h-80 flex-1 border border-gold p-1.5">
            <iframe
              title={t(ui.mapTitle)}
              src={embedUrl(venue.mapQuery, locale)}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="min-h-80 w-full flex-1 border-0 bg-cream sepia-[.15] saturate-[.65]"
            />
          </Reveal>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-6 lg:col-span-2">
          {rest.map((photo, i) => (
            <li key={photo.alt.en} className="max-sm:first:col-span-2">
              <RevealImage delay={i * 0.1} className="aspect-[3/2] bg-cream">
                <Image src={photo.src} alt={t(photo.alt)} placeholder="blur" sizes="(min-width: 640px) 400px, 90vw" className="grade size-full object-cover" />
              </RevealImage>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
