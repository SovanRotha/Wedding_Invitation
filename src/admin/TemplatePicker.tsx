"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { Backdrop } from "@/components/ornaments/Botanicals";
import { Divider, OrnamentContext } from "@/components/ornaments/Ornaments";
import type { Appearance } from "@/lib/types";
import { fontFamilies } from "@/site/theme";
import { templateOf } from "@/site/templates";

export type Preset = Pick<Appearance, "colors" | "fonts" | "decor">;

interface Props {
  presets: Record<string, Preset>;
  value: string;
  names: [string, string];
  onChoose: (key: string) => void;
}

const groups = { khmer: "Khmer traditional", classic: "Classic" };

export function TemplatePicker({ presets, value, names, onChoose }: Props) {
  const option = ([key, preset]: [string, Preset]) => {
    const { name, note } = templateOf(key);
    return (
      <label key={key} className="group cursor-pointer">
        <input type="radio" name="template" value={key} checked={value === key} onChange={() => onChoose(key)} className="peer sr-only" />
        <span className="relative block outline-offset-4 outline-gold-dark ring-gold-dark ring-offset-3 transition-shadow duration-300 group-hover:shadow-paper peer-checked:ring-2 peer-focus-visible:outline-2">
          <Miniature template={key} preset={preset} names={names} />
          {value === key && (
            <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-gold-dark text-white">
              <Check className="size-4" strokeWidth={2} aria-hidden="true" />
            </span>
          )}
        </span>
        <span className="mt-3 block font-display text-xl leading-tight">{name}</span>
        <span className="mt-1 block text-sm leading-snug text-ink/70">{note}</span>
        <span aria-hidden="true" className="mt-2 flex gap-1">
          {(["gold", "bronze", "cream", "ivory", "ink"] as const).map((c) => (
            <span key={c} className="size-4 border border-ink/15" style={{ background: preset.colors[c] }} />
          ))}
        </span>
      </label>
    );
  };
  return (
    <div role="radiogroup" aria-label="Template" className="flex flex-col gap-9">
      {(Object.keys(groups) as (keyof typeof groups)[]).map((group) => (
        <div key={group}>
          <h3 className="mb-4 text-2xl">{groups[group]}</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3">{Object.entries(presets).filter(([key]) => templateOf(key).group === group).map(option)}</div>
        </div>
      ))}
    </div>
  );
}

/** The template’s envelope and card, in the same proportions as sections/EnvelopeOpening.tsx. */
function Miniature({ template, preset, names }: { template: string; preset: Preset; names: [string, string] }) {
  const { art, backdrop, card, crest, ornament } = templateOf(template);
  const { colors, fonts, decor } = preset;
  const picture = { alt: "", sizes: "320px" } as const;
  return (
    <span aria-hidden="true" className="relative block aspect-[4/5] overflow-hidden [container-type:inline-size]">
      <Backdrop backdrop={backdrop} unit="1.9cqw" sizes="560px" />
      <span className="absolute left-[9%] top-[8%] block w-[82%] [container-type:inline-size]">
        <Image src={art.envelopeBack} {...picture} className="h-auto w-full" />
        <span className="absolute left-[11.4%] top-[0.8%] block w-[77.5%] [aspect-ratio:1230/1500]" style={{ clipPath: "inset(-20% -20% 0 -20%)" }}>
          {card ? (
            <Image src={card} {...picture} className="h-auto w-full" />
          ) : (
            <span className="absolute inset-x-[6%] bottom-0 top-[3.5%] block shadow-paper" style={{ background: colors.ivory }}>
              <span className="absolute inset-[3cqw] block border" style={{ borderColor: colors.gold }} />
              {crest && <Image src={crest} {...picture} className="absolute left-1/2 top-[5cqw] h-auto w-[34cqw] -translate-x-1/2" />}
              {decor.flowers && (
                <>
                  <Image src={art.spray} {...picture} className="absolute -left-[9cqw] -top-[8cqw] h-auto w-[31cqw] max-w-none -scale-y-100" />
                  <Image src={art.spray} {...picture} className="absolute -right-[9cqw] -top-[8cqw] h-auto w-[31cqw] max-w-none -scale-100" />
                </>
              )}
            </span>
          )}
          <span className="absolute inset-x-[14%] top-[27%] flex flex-col items-center text-center leading-[1.15]" style={{ color: colors.bronze, fontFamily: `var(${fontFamilies[fonts.script].variable}), var(--font-moul), cursive`, fontSize: "11cqw" }}>
            <span>{names[0]}</span>
            <span className="text-[0.55em]">&amp;</span>
            <span>{names[1]}</span>
            <span className="mt-[2cqw] block" style={{ color: colors.gold }}>
              <OrnamentContext value={ornament}>
                <Divider className="!w-[34cqw] !text-inherit" />
              </OrnamentContext>
            </span>
          </span>
        </span>
        <Image src={art.envelopeFront} {...picture} className="absolute left-0 top-0 h-auto w-full" />
        <Image src={art.seal} {...picture} className="absolute left-[41%] top-[77.5%] h-auto w-[18.5%]" />
      </span>
    </span>
  );
}
