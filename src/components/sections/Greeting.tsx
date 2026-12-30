"use client";

import { Divider } from "@/components/ornaments/Ornaments";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { Reveal } from "@/components/ui/Reveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { fill } from "@/i18n/ui";
import { useUi, useWedding } from "@/site/SiteProvider";
import { digits } from "@/lib/format";

export function Greeting({ guestName, seats }: { guestName: string | null; seats: number | null }) {
  const { t, locale } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const families = [
    { ...wedding.groom, relation: ui.sonOf },
    { ...wedding.bride, relation: ui.daughterOf },
  ];
  return (
    <section aria-label={t(ui.youAreInvited)} className="gutter py-16 text-center sm:py-24">
      <Reveal className="mx-auto max-w-3xl">
        <h2 className="text-[clamp(1.75rem,6vw,2.75rem)] italic leading-tight">{guestName ? `${t(ui.dear)} ${guestName}` : t(ui.dearAll)}</h2>
        <p className="mt-7 font-display text-[1.375rem] leading-relaxed sm:text-[1.75rem] sm:leading-normal lang-lede">{t(ui.greeting)}</p>
        {seats && <p className="mt-6 text-ink/85">{fill(t(ui.seats), { n: digits(seats, locale) })}</p>}
      </Reveal>
      <Reveal delay={0.1} className="mt-12 flex justify-center">
        <Divider />
      </Reveal>
      <div className="mx-auto mt-10 grid max-w-3xl gap-10 sm:grid-cols-2">
        {families.map((p, i) => (
          <Reveal key={p.relation.en} delay={0.1 + i * 0.12}>
            {p.photo && (
              <div className="mx-auto mb-7 w-44 border border-gold bg-white p-1.5 shadow-paper sm:w-52">
                <PhotoImage photo={p.photo} alt={t(p.photo.alt) || t(p.name)} sizes="208px" className="grade aspect-[4/5] w-full object-cover" />
              </div>
            )}
            <p className="names text-bronze [--names:3.75rem]">{t(p.name)}</p>
            {t(p.parents) && (
              <>
                <p className="mt-3 font-display text-lg italic text-ink/75">{t(p.relation)}</p>
                <p className="mx-auto whitespace-pre-line font-display text-xl leading-snug lang-parents">{t(p.parents)}</p>
              </>
            )}
            {t(p.introduction) && <p className="mx-auto mt-5 max-w-sm whitespace-pre-line text-base text-ink/85">{t(p.introduction)}</p>}
          </Reveal>
        ))}
      </div>
    </section>
  );
}
