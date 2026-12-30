import type { Appearance } from "@/lib/types";
import { templateOf } from "./templates";

/** Font choices offered in the dashboard. Loaded in app/fonts.ts. */
export const fontFamilies: Record<string, { name: string; variable: string }> = {
  cormorant: { name: "Cormorant Garamond", variable: "--font-cormorant" },
  playfair: { name: "Playfair Display", variable: "--font-playfair" },
  garamond: { name: "EB Garamond", variable: "--font-garamond" },
  lato: { name: "Lato", variable: "--font-lato" },
  sourceSans: { name: "Source Sans", variable: "--font-source-sans" },
  cinzel: { name: "Cinzel", variable: "--font-cinzel" },
  marcellus: { name: "Marcellus", variable: "--font-marcellus" },
  vibes: { name: "Great Vibes", variable: "--font-vibes" },
  pinyon: { name: "Pinyon Script", variable: "--font-pinyon" },
  parisienne: { name: "Parisienne", variable: "--font-parisienne" },
  allura: { name: "Allura", variable: "--font-allura" },
};

const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);
const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** Overrides the defaults in globals.css. Only known fonts and plain hex colours get through. */
export function themeCss({ template, colors, fonts, decor }: Appearance): string {
  const { petals, grade } = templateOf(template);
  const variables = [
    ...petals.map((tint, i) => `--petal-${i + 1}:${tint}`),
    ...(grade ? [`--site-grade:${grade}`] : []),
    ...Object.entries(colors).filter(([, hex]) => isHex(hex)).map(([name, hex]) => `--site-${kebab(name)}:${hex}`),
    ...Object.entries(fonts).filter(([, key]) => key in fontFamilies).map(([name, key]) => `--site-font-${name}:var(${fontFamilies[key].variable})`),
  ];
  const hidden = Object.entries(decor).filter(([, shown]) => !shown).map(([name]) => `.decor-${kebab(name)}`);
  return `:root{${variables.join(";")}}${hidden.length ? `${hidden.join(",")}{display:none!important}` : ""}`;
}
