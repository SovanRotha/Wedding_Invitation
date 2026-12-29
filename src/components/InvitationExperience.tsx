"use client";

import { AnimatePresence, MotionConfig } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { wedding } from "@/data/wedding";
import { useMusic } from "@/lib/useMusic";
import type { Text } from "@/lib/types";
import { Navigation } from "./Navigation";
import { Closing } from "./sections/Closing";
import { Countdown } from "./sections/Countdown";
import { Details } from "./sections/Details";
import { Gallery } from "./sections/Gallery";
import { GiftAndShare } from "./sections/GiftAndShare";
import { Greeting } from "./sections/Greeting";
import { Guestbook } from "./sections/Guestbook";
import { Hero } from "./sections/Hero";
import { Location } from "./sections/Location";
import { Opening } from "./sections/Opening";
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

export function InvitationExperience({ addressee }: { addressee: Addressee | null }) {
  const { t } = useLanguage();
  const [opened, setOpened] = useState(false);
  const { playing, play, pause, screen } = useMusic(wedding.music);
  const main = useRef<HTMLElement>(null);
  const guestName = addressee && t(addressee.name);
  const seats = addressee?.seats ?? null;

  useEffect(() => {
    document.documentElement.style.overflow = opened ? "" : "hidden";
    if (opened) main.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [opened]);

  const finishOpening = useCallback(() => setOpened(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {!opened && <Opening key="opening" guestName={guestName} onOpen={play} onOpened={finishOpening} />}
      </AnimatePresence>
      {opened && <Navigation />}
      <main ref={main} tabIndex={-1} inert={!opened} className="outline-none">
        <Hero opened={opened} />
        <Greeting guestName={guestName} seats={seats} />
        {wedding.music.kind === "youtube" && <OurSong screen={screen} />}
        <Story />
        <Countdown />
        <Details />
        <Gallery />
        <Location />
        <Rsvp guestSlug={addressee?.slug ?? null} guestName={guestName} seats={seats} />
        <Guestbook guestName={guestName} />
        <GiftAndShare />
        <Closing />
      </main>
      {opened && <MusicButton playing={playing} play={play} pause={pause} />}
    </MotionConfig>
  );
}
