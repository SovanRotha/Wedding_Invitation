"use client";

import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Divider } from "@/components/ornaments/Ornaments";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useTemplate, useUi, useWedding } from "@/site/SiteProvider";
import { sectionsToShow } from "@/site/sections";
import { settle } from "@/lib/motion";

const links = ["story", "details", "gallery", "location", "rsvp", "guestbook"] as const;
type SectionId = (typeof links)[number];
const isLink = (key: string): key is SectionId => (links as readonly string[]).includes(key);

/** The section crossing the middle of the screen, if any. */
function useActiveSection(): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id as SectionId;
          setActive((current) => (entry.isIntersecting ? id : current === id ? null : current));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const id of links) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return active;
}

export function Navigation() {
  const { t } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const { hero } = useTemplate();
  const sections = sectionsToShow(wedding).filter(isLink);
  const active = useActiveSection();
  const menu = useRef<HTMLDialogElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={settle(1.2, 0.8)}
      className={`fixed inset-x-0 top-0 z-30 transition-[background-color,box-shadow] duration-700 ${scrolled || hero === "panel" || hero === "gable" ? "bg-ivory/95 shadow-[0_1px_0_rgb(198_164_92/0.45)]" : ""}`}
    >
      <nav aria-label={t(ui.nav.label)} className="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-4 sm:px-8">
        <a href="#top" aria-label={t(ui.nav.top)} className="flex min-h-11 items-center gap-1 font-display text-2xl font-medium">
          {wedding.groom.initial || t(wedding.groom.name)[0]}
          <span className="text-lg italic text-bronze">&amp;</span>
          {wedding.bride.initial || t(wedding.bride.name)[0]}
        </a>
        <ul className="hidden items-center gap-8 lg:flex">
          {sections.map((id) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={active === id ? "location" : undefined} className="relative flex min-h-11 items-center text-base">
                {t(ui.nav[id])}
                {active === id && <motion.span layoutId="nav-mark" transition={settle(0.7)} className="absolute inset-x-0 bottom-1.5 h-px bg-gold-dark" />}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <button
            type="button"
            aria-label={t(ui.nav.open)}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => {
              menu.current?.showModal();
              setOpen(true);
            }}
            className="grid size-11 place-items-center lg:hidden"
          >
            <Menu className="size-6" strokeWidth={1.25} aria-hidden="true" />
          </button>
        </div>
      </nav>

      <dialog
        ref={menu}
        aria-label={t(ui.nav.label)}
        onClose={() => setOpen(false)}
        className="paper h-dvh w-screen overflow-y-auto bg-ivory text-ink transition-opacity duration-500 starting:opacity-0"
      >
        <button type="button" aria-label={t(ui.nav.close)} onClick={() => menu.current?.close()} className="absolute right-4 top-2.5 grid size-11 place-items-center">
          <X className="size-6" strokeWidth={1.25} aria-hidden="true" />
        </button>
        {open && (
          <motion.ul initial="hidden" animate="show" transition={{ staggerChildren: 0.07, delayChildren: 0.1 }} className="flex min-h-full flex-col items-center justify-center gap-1 py-16">
            {sections.map((id) => (
              <motion.li key={id} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: settle(0.9) } }}>
                <a href={`#${id}`} onClick={() => menu.current?.close()} className="block px-6 py-2 font-display text-[2.25rem] leading-snug">
                  {t(ui.nav[id])}
                </a>
              </motion.li>
            ))}
            <li aria-hidden="true" className="mt-6">
              <Divider />
            </li>
          </motion.ul>
        )}
      </dialog>
    </motion.header>
  );
}
