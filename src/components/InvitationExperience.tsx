"use client";

import { AnimatePresence, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { api } from "@/lib/api";
import type { SectionKey, Text } from "@/lib/types";
import { useMusic } from "@/lib/useMusic";
import { useSite } from "@/site/SiteProvider";
import { sectionsToShow } from "@/site/sections";
import { Navigation } from "./Navigation";
import { Closing } from "./sections/Closing";
import { Countdown } from "./sections/Countdown";
import { CurtainOpening } from "./sections/CurtainOpening";
import { Details } from "./sections/Details";
import { Gallery } from "./sections/Gallery";
import { GiftAndShare } from "./sections/GiftAndShare";
import { Greeting } from "./sections/Greeting";
import { Guestbook } from "./sections/Guestbook";
import { Hero } from "./sections/Hero";
import { Location } from "./sections/Location";
import { EnvelopeOpening } from "./sections/EnvelopeOpening";
import { OurSong } from "./sections/OurSong";
import { Rsvp } from "./sections/Rsvp";
import { Story } from "./sections/Story";
import { MusicButton } from "./ui/MusicButton";

/** Who the invitation is addressed to. Null when opened from the general link. */
export interface Addressee {
  slug: string | null;
  name: Text;
  seats: number | null;
}

/** Counts one visit per invitation per browser session. */
function useVisit(slug: string | null, preview: boolean) {
  useEffect(() => {
    if (preview) return;
    const key = `wedding.visit.${slug ?? "open"}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Without storage a reload counts again, which is harmless.
    }
    api.recordVisit(slug).catch(() => {});
  }, [slug, preview]);
}

export function InvitationExperience({ addressee }: { addressee: Addressee | null }) {
  const { t } = useLanguage();
  const { content, preview } = useSite();
  const { music, appearance } = content;
  const [opened, setOpened] = useState(appearance.opening === "none");
  const [revealed, setRevealed] = useState(opened);
  const { playing, play, pause, screen } = useMusic(music);
  const main = useRef<HTMLElement>(null);
  const guestName = addressee && t(addressee.name);
  const slug = addressee?.slug ?? null;
  const seats = addressee?.seats ?? null;
  useVisit(slug, preview);

  useEffect(() => {
    document.documentElement.style.overflow = opened ? "" : "hidden";
    if (opened) main.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [opened]);

  const reveal = useCallback(() => setRevealed(true), []);
  const finishOpening = useCallback(() => {
    setRevealed(true);
    setOpened(true);
  }, []);
  const Opening = appearance.opening === "envelope" ? EnvelopeOpening : CurtainOpening;

  const sections: Record<SectionKey, ReactNode> = {
    greeting: <Greeting key="greeting" guestName={guestName} seats={seats} />,
    song: <OurSong key="song" screen={screen} />,
    story: <Story key="story" />,
    countdown: <Countdown key="countdown" />,
    details: <Details key="details" />,
    gallery: <Gallery key="gallery" />,
    location: <Location key="location" />,
    rsvp: <Rsvp key="rsvp" guestSlug={slug} guestName={guestName} seats={seats} />,
    guestbook: <Guestbook key="guestbook" guestName={guestName} />,
    gift: <GiftAndShare key="gift" />,
    closing: <Closing key="closing" />,
  };
  const shown = sectionsToShow(content);
  // A YouTube song needs its player on the page, so hiding that section silences it.
  const hasMusic = music && (music.kind === "file" || shown.includes("song"));

  return (
    <MotionConfig reducedMotion={appearance.motion === "reduced" ? "always" : "user"}>
      <AnimatePresence>
        {!opened && <Opening key="opening" guestName={guestName} onOpen={play} onReveal={reveal} onOpened={finishOpening} />}
      </AnimatePresence>
      {opened && <Navigation />}
      <main ref={main} tabIndex={-1} inert={!opened} className="outline-none">
        <Hero opened={revealed} />
        {shown.map((key) => sections[key])}
      </main>
      {opened && hasMusic && <MusicButton title={music.title} playing={playing} play={play} pause={pause} />}
    </MotionConfig>
  );
}
