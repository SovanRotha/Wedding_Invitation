"use client";

import { motion, useScroll } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { Spray } from "@/components/ornaments/Botanicals";
import { Reveal, RevealImage } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { wedding } from "@/data/wedding";
import { useLanguage } from "@/i18n/LanguageProvider";
import { ui } from "@/i18n/ui";

/** Each photograph gets its own proportion, as if laid out by hand in an album. */
const crops = ["aspect-[4/5] lg:max-w-sm", "aspect-[3/2]", "aspect-square lg:max-w-md", "aspect-[4/3]", "aspect-[3/2]"];

export function Story() {
  const { t } = useLanguage();
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 70%", "end 70%"] });

  return (
    <section id="story" aria-labelledby="story-title" className="relative overflow-hidden py-20 sm:py-28">
      <Spray corner="br" className="-right-28 top-[33%] hidden w-80 xl:block" />
      <Spray corner="bl" className="-left-28 top-[60%] hidden w-80 xl:block" />
      <div className="gutter">
        <SectionHeading id="story-title" title={t(ui.storyTitle)} intro={t(ui.storyIntro)} />
      </div>
      <ol ref={list} className="relative mx-auto mt-16 max-w-6xl px-6 sm:px-10 lg:mt-24">
        <li aria-hidden="true" role="presentation" className="absolute bottom-0 left-6 top-0 w-px bg-gold/25 sm:left-10 lg:left-1/2">
          <motion.span className="absolute inset-0 origin-top bg-gold" style={{ scaleY: scrollYProgress }} />
        </li>
        {wedding.story.map((chapter, i) => {
          const flip = i % 2 === 1;
          return (
            <li key={chapter.title.en} className="relative pb-20 pl-7 last:pb-4 lg:grid lg:grid-cols-2 lg:items-center lg:gap-28 lg:pb-28 lg:pl-0">
              <span aria-hidden="true" className="absolute left-0 top-2 z-[1] size-2.5 -translate-x-1/2 rotate-45 border border-gold-dark bg-ivory lg:left-1/2 lg:top-1/2" />
              <RevealImage className={`${crops[i % crops.length]} ${flip ? "lg:order-2" : "lg:ml-auto"} w-full bg-cream`}>
                <Image
                  src={chapter.photo.src}
                  alt={t(chapter.photo.alt)}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 480px, 90vw"
                  style={{ objectPosition: chapter.photo.focus }}
                  className="grade size-full object-cover"
                />
              </RevealImage>
              <Reveal delay={0.12} className={`mt-7 lg:mt-0 lg:max-w-sm ${flip ? "lg:ml-auto lg:text-right" : ""}`}>
                <p className="font-display text-2xl italic text-bronze">{t(chapter.date)}</p>
                <h3 className="mt-1 text-[2rem] leading-tight sm:text-[2.5rem] lang-h3">{t(chapter.title)}</h3>
                <p className="mt-4 text-ink/85">{t(chapter.body)}</p>
              </Reveal>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
