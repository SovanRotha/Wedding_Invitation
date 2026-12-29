import { Divider } from "@/components/ornaments/Ornaments";
import { Reveal, RevealText } from "./Reveal";

export function SectionHeading({ id, title, intro }: { id: string; title: string; intro?: string }) {
  return (
    <header className="mx-auto flex max-w-2xl flex-col items-center text-center">
      <h2 id={id} className="lang-title">
        <RevealText text={title} />
      </h2>
      <Reveal delay={0.15} className="mt-5 flex flex-col items-center gap-5">
        <Divider />
        {intro && <p className="max-w-md font-display text-xl leading-relaxed text-ink/85 sm:text-[1.375rem]">{intro}</p>}
      </Reveal>
    </header>
  );
}
