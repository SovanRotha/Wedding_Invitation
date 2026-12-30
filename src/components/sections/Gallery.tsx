"use client";

import { useState } from "react";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { RevealImage } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi, useWedding } from "@/site/SiteProvider";
import { Lightbox } from "./Lightbox";

export function Gallery() {
  const { t } = useLanguage();
  const ui = useUi();
  const [open, setOpen] = useState<number | null>(null);
  const photos = useWedding().gallery;

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="py-20 sm:py-28">
      <div className="gutter">
        <SectionHeading id="gallery-title" title={t(ui.galleryTitle)} intro={t(ui.galleryIntro)} />
      </div>
      <ul className="mx-auto mt-14 max-w-[88rem] columns-2 gap-3 px-3 sm:gap-5 sm:px-8 lg:mt-20 lg:columns-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="mb-3 break-inside-avoid sm:mb-5">
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={[t(ui.viewPhoto), t(photo.alt)].filter(Boolean).join(": ")}
              className="group relative block w-full cursor-zoom-in overflow-hidden bg-cream"
            >
              <RevealImage>
                <PhotoImage
                  photo={photo}
                  alt=""
                  sizes="(min-width: 1024px) 440px, 48vw"
                  className="grade h-auto w-full transition-transform duration-[1.4s] ease-silk group-hover:scale-[1.045]"
                />
              </RevealImage>
              <span className="pointer-events-none absolute inset-2 border border-white/0 transition-all duration-700 ease-silk group-hover:inset-3.5 group-hover:border-white/85" />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox photos={photos} index={open} onChange={setOpen} />
    </section>
  );
}
