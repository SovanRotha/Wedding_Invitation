"use client";

import type { RefObject } from "react";
import { Spray } from "@/components/ornaments/Botanicals";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi, useWedding } from "@/site/SiteProvider";

/** The song's video in a white and gold mount. YouTube requires its player to stay visible. */
export function OurSong({ screen }: { screen: RefObject<HTMLDivElement | null> }) {
  const { t } = useLanguage();
  const { music } = useWedding();
  const ui = useUi();
  return (
    <section aria-labelledby="song-title" className="gutter pb-16 text-center sm:pb-24">
      <h2 id="song-title" className="names text-bronze [--names:clamp(2.75rem,10vw,4rem)]">
        {t(ui.ourSong)}
      </h2>
      <p className="mt-2 font-display text-xl">{music && t(music.title)}</p>
      <div className="relative mx-auto mt-9 max-w-2xl">
        {/* Behind the mount: nothing may cover the player itself */}
        <Spray corner="tl" className="-left-16 -top-16 hidden w-52 sm:block lg:-left-28 lg:-top-24 lg:w-64" />
        <div className="relative bg-white p-3 shadow-paper sm:p-4">
          <div className="border border-gold p-1.5">
            <div ref={screen} className="aspect-video bg-cream [&>iframe]:size-full" />
          </div>
        </div>
      </div>
    </section>
  );
}
