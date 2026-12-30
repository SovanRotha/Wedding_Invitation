"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi } from "@/site/SiteProvider";
import { digits } from "@/lib/format";
import { settle } from "@/lib/motion";
import type { Photo } from "@/lib/types";

interface LightboxProps {
  photos: Photo[];
  index: number | null;
  onChange: (index: number | null) => void;
}

const SWIPE = 60;

/** Full-screen viewer. A native modal dialog, so focus is trapped and restored for us. */
export function Lightbox({ photos, index, onChange }: LightboxProps) {
  const { t, locale } = useLanguage();
  const ui = useUi();
  const dialog = useRef<HTMLDialogElement>(null);
  const [direction, setDirection] = useState(1);
  const isOpen = index !== null;

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (isOpen && !el.open) el.showModal();
    if (!isOpen && el.open) el.close();
  }, [isOpen]);

  const step = (by: 1 | -1) => {
    if (index === null) return;
    setDirection(by);
    onChange((index + by + photos.length) % photos.length);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };

  const photo = index === null ? null : photos[index];
  const control = "grid size-12 place-items-center rounded-full text-ivory transition-colors hover:bg-ivory/15";

  return (
    <dialog
      ref={dialog}
      aria-label={t(ui.photoViewer)}
      onClose={() => onChange(null)}
      onKeyDown={onKeyDown}
      className="h-dvh w-screen overflow-hidden bg-[#231b14] text-ivory transition-opacity duration-500 starting:opacity-0"
    >
      {photo && index !== null && (
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="pl-2 font-display text-lg" aria-live="polite">
              {digits(index + 1, locale)} / {digits(photos.length, locale)}
              <span className="sr-only"> {t(photo.alt)}</span>
            </p>
            <button type="button" onClick={() => onChange(null)} aria-label={t(ui.close)} className={control}>
              <X className="size-6" strokeWidth={1.25} aria-hidden="true" />
            </button>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={index}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 70 }),
                  center: { opacity: 1, x: 0 },
                  exit: (d: number) => ({ opacity: 0, x: d * -70 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={settle(0.7)}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.5}
                onDragEnd={(_, { offset }) => {
                  if (Math.abs(offset.x) > SWIPE) step(offset.x < 0 ? 1 : -1);
                }}
                className="absolute inset-x-4 inset-y-3 cursor-grab touch-pan-y active:cursor-grabbing sm:inset-x-20"
              >
                <PhotoImage photo={photo} alt={t(photo.alt)} fill sizes="100vw" style={{ backgroundColor: "transparent", objectPosition: "center" }} draggable={false} className="grade object-contain" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1">
            <button type="button" onClick={() => step(-1)} aria-label={t(ui.previous)} className={control}>
              <ChevronLeft className="size-7" strokeWidth={1.25} aria-hidden="true" />
            </button>
            <p aria-hidden="true" className="text-center font-display text-xl italic">{t(photo.alt)}</p>
            <button type="button" onClick={() => step(1)} aria-label={t(ui.next)} className={control}>
              <ChevronRight className="size-7" strokeWidth={1.25} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
