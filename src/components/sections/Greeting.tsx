"use client";

import { Divider } from "@/components/ornaments/Ornaments";
import { Reveal } from "@/components/ui/Reveal";
import { wedding } from "@/data/wedding";
import { useLanguage } from "@/i18n/LanguageProvider";
import { fill, ui } from "@/i18n/ui";
import { digits } from "@/lib/format";

export function Greeting({ guestName, seats }: { guestName: string | null; seats: number | null }) {
  const { t, locale } = useLanguage();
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
          <Reveal key={p.name.en} delay={0.1 + i * 0.12}>
            <p className="names text-bronze [--names:3.75rem]">{t(p.name)}</p>
            <p className="mt-3 font-display text-lg italic text-ink/75">{t(p.relation)}</p>
            <p className="mx-auto whitespace-pre-line font-display text-xl leading-snug lang-parents">{t(p.parents)}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
