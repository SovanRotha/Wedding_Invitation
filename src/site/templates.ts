import type { StaticImageData } from "next/image";
import royalCard from "@/assets/botanical/card.webp";
import royalBack from "@/assets/botanical/envelope-back.webp";
import royalFront from "@/assets/botanical/envelope-front.webp";
import royalPearls from "@/assets/botanical/pearls.webp";
import royalSeal from "@/assets/botanical/seal.webp";
import royalSpray from "@/assets/botanical/white-spray.webp";
import royalSatin from "@/assets/photos/satin.jpg";
import blushSatin from "@/assets/templates/blush/satin.webp";
import blushEnvelopeBack from "@/assets/templates/blush/envelope-back.webp";
import blushEnvelopeFront from "@/assets/templates/blush/envelope-front.webp";
import blushSpray from "@/assets/templates/blush/spray.webp";
import blushPearls from "@/assets/templates/blush/pearls.webp";
import blushSeal from "@/assets/templates/blush/seal.webp";
import emeraldSatin from "@/assets/templates/emerald/satin.webp";
import emeraldEnvelopeBack from "@/assets/templates/emerald/envelope-back.webp";
import emeraldEnvelopeFront from "@/assets/templates/emerald/envelope-front.webp";
import emeraldSpray from "@/assets/templates/emerald/spray.webp";
import emeraldPearls from "@/assets/templates/emerald/pearls.webp";
import emeraldSeal from "@/assets/templates/emerald/seal.webp";
import midnightSatin from "@/assets/templates/midnight/satin.webp";
import midnightEnvelopeBack from "@/assets/templates/midnight/envelope-back.webp";
import midnightEnvelopeFront from "@/assets/templates/midnight/envelope-front.webp";
import midnightSpray from "@/assets/templates/midnight/spray.webp";
import midnightPearls from "@/assets/templates/midnight/pearls.webp";
import midnightSeal from "@/assets/templates/midnight/seal.webp";
import gardenSatin from "@/assets/templates/garden/satin.webp";
import gardenEnvelopeBack from "@/assets/templates/garden/envelope-back.webp";
import gardenEnvelopeFront from "@/assets/templates/garden/envelope-front.webp";
import gardenSpray from "@/assets/templates/garden/spray.webp";
import gardenPearls from "@/assets/templates/garden/pearls.webp";
import gardenSeal from "@/assets/templates/garden/seal.webp";
import heritageSatin from "@/assets/templates/heritage/satin.webp";
import heritageEnvelopeBack from "@/assets/templates/heritage/envelope-back.webp";
import heritageEnvelopeFront from "@/assets/templates/heritage/envelope-front.webp";
import heritageSpray from "@/assets/templates/heritage/spray.webp";
import heritagePearls from "@/assets/templates/heritage/pearls.webp";
import heritageSeal from "@/assets/templates/heritage/seal.webp";
import angkorEnvelopeBack from "@/assets/templates/angkor/envelope-back.webp";
import angkorEnvelopeFront from "@/assets/templates/angkor/envelope-front.webp";
import angkorSpray from "@/assets/templates/angkor/spray.webp";
import angkorPearls from "@/assets/templates/angkor/pearls.webp";
import angkorSeal from "@/assets/templates/angkor/seal.webp";
import angkorCrest from "@/assets/templates/angkor/crest.webp";
import angkorSkyline from "@/assets/templates/angkor/skyline.webp";
import moonlightEnvelopeBack from "@/assets/templates/moonlight/envelope-back.webp";
import moonlightEnvelopeFront from "@/assets/templates/moonlight/envelope-front.webp";
import moonlightSpray from "@/assets/templates/moonlight/spray.webp";
import moonlightPearls from "@/assets/templates/moonlight/pearls.webp";
import moonlightSeal from "@/assets/templates/moonlight/seal.webp";
import moonlightCrest from "@/assets/templates/moonlight/crest.webp";
import moonlightSkyline from "@/assets/templates/moonlight/skyline.webp";
import sandstoneEnvelopeBack from "@/assets/templates/sandstone/envelope-back.webp";
import sandstoneEnvelopeFront from "@/assets/templates/sandstone/envelope-front.webp";
import sandstoneSpray from "@/assets/templates/sandstone/spray.webp";
import sandstonePearls from "@/assets/templates/sandstone/pearls.webp";
import sandstoneSeal from "@/assets/templates/sandstone/seal.webp";
import sandstoneCrest from "@/assets/templates/sandstone/crest.webp";
import sandstoneSkyline from "@/assets/templates/sandstone/skyline.webp";
import silkEnvelopeBack from "@/assets/templates/silk/envelope-back.webp";
import silkEnvelopeFront from "@/assets/templates/silk/envelope-front.webp";
import silkSpray from "@/assets/templates/silk/spray.webp";
import silkPearls from "@/assets/templates/silk/pearls.webp";
import silkSeal from "@/assets/templates/silk/seal.webp";
import silkCrest from "@/assets/templates/silk/crest.webp";
import silkBrocade from "@/assets/templates/silk/brocade.webp";

export type OrnamentStyle = "scroll" | "deco" | "leaf" | "lotus" | "kbach";

/** The parts of a template that are drawn rather than chosen. Colours, fonts and decor presets live in Laravel's Appearance::TEMPLATES. */
export interface Template {
  name: string;
  note: string;
  /** Where the dashboard lists it. */
  group: "classic" | "khmer";
  art: Record<"envelopeBack" | "envelopeFront" | "spray" | "pearls" | "seal", StaticImageData>;
  /** Behind the envelope, the countdown and the RSVP: a cloth, or a sky with Angkor Wat on the horizon. */
  backdrop: { satin: StaticImageData } | { sky: string; skyline: StaticImageData };
  /** Drawn at the head of the card. */
  crest?: StaticImageData;
  /** A finished card picture. Without one, the card is plain paper with the template's frame and flowers. */
  card?: StaticImageData;
  ornament: OrnamentStyle;
  /** portrait: names beside a framed photograph. arch: photograph in an arch. panel: photograph beside satin. gable: photograph under a temple gable, on the backdrop. */
  hero: "portrait" | "arch" | "panel" | "gable";
  /** The backdrop is dark, so writing on it turns light. */
  dark?: boolean;
  petals: [string, string, string];
  /** Colour grade for photographs. */
  grade?: string;
}

/** Skies are drawn in units of --u, a hundredth of the skyline's width, so the sun stays behind the towers at any size. */
const sunrise = [
  "radial-gradient(circle at 50% calc(100% - 17 * var(--u)), #fff0c2 0 calc(4.6 * var(--u)), rgb(255 205 120 / .5) calc(4.7 * var(--u)), transparent calc(24 * var(--u)))",
  "linear-gradient(#2a0a24, #6a1c33 34%, #b0402f 64%, #e58c3f 86%, #f6c677)",
].join(",");
const moonrise = [
  "radial-gradient(circle at 84% calc(4.4 * var(--u)), #fff8e2 0 calc(2.7 * var(--u)), rgb(255 246 220 / .26) calc(2.8 * var(--u)), transparent calc(12 * var(--u)))",
  ...[[7, 12, 1], [16, 31, 1.4], [24, 8, 1], [31, 22, 1], [43, 5, 1.4], [57, 13, 1], [66, 27, 1], [91, 34, 1.4], [96, 17, 1], [11, 46, 1], [88, 49, 1]].map(([x, y, size]) => `radial-gradient(circle at ${x}% ${y}%, rgb(255 250 230 / .9) 0 ${size}px, transparent ${size + 0.7}px)`),
  "linear-gradient(#0d0a28, #251e58 50%, #5a4f98 88%, #8d80bd)",
].join(",");

/** The artwork is made by scripts/template-art.mjs and scripts/khmer-art.mjs. */
export const templates: Record<string, Template> = {
  royal: {
    name: "Royal Luxury", note: "Champagne satin, gold scrolls, white daisies", group: "classic",
    backdrop: { satin: royalSatin },
    art: { envelopeBack: royalBack, envelopeFront: royalFront, spray: royalSpray, pearls: royalPearls, seal: royalSeal },
    card: royalCard, ornament: "scroll", hero: "portrait", petals: ["#f0dcbf", "#fbf1e0", "#e6c896"],
  },
  blush: {
    name: "Blush Romance", note: "Rose satin, pink blooms, a photograph in an arch", group: "classic",
    backdrop: { satin: blushSatin },
    art: { envelopeBack: blushEnvelopeBack, envelopeFront: blushEnvelopeFront, spray: blushSpray, pearls: blushPearls, seal: blushSeal },
    ornament: "leaf", hero: "arch", petals: ["#f3c6c4", "#fde9e6", "#e3a3a5"],
  },
  emerald: {
    name: "Emerald Court", note: "Deep green satin, gold deco lines", group: "classic",
    backdrop: { satin: emeraldSatin },
    art: { envelopeBack: emeraldEnvelopeBack, envelopeFront: emeraldEnvelopeFront, spray: emeraldSpray, pearls: emeraldPearls, seal: emeraldSeal },
    ornament: "deco", hero: "portrait", dark: true, petals: ["#efe3bd", "#fbf6e3", "#d3b768"], grade: "sepia(0.12) saturate(0.92) brightness(1.02)",
  },
  midnight: {
    name: "Midnight Pearl", note: "Navy satin, pearls, a bold half-page photograph", group: "classic",
    backdrop: { satin: midnightSatin },
    art: { envelopeBack: midnightEnvelopeBack, envelopeFront: midnightEnvelopeFront, spray: midnightSpray, pearls: midnightPearls, seal: midnightSeal },
    ornament: "deco", hero: "panel", dark: true, petals: ["#dfe5f2", "#ffffff", "#c9b27c"], grade: "saturate(0.88) brightness(1.02)",
  },
  garden: {
    name: "Garden Sage", note: "Soft sage, leafy sprigs, a photograph in an arch", group: "classic",
    backdrop: { satin: gardenSatin },
    art: { envelopeBack: gardenEnvelopeBack, envelopeFront: gardenEnvelopeFront, spray: gardenSpray, pearls: gardenPearls, seal: gardenSeal },
    ornament: "leaf", hero: "arch", petals: ["#dfe6cd", "#fbfbf3", "#bccaa0"], grade: "sepia(0.1) saturate(0.92) brightness(1.03)",
  },
  heritage: {
    name: "Khmer Heritage", note: "Crimson and gold with lotus ornaments", group: "khmer",
    backdrop: { satin: heritageSatin },
    art: { envelopeBack: heritageEnvelopeBack, envelopeFront: heritageEnvelopeFront, spray: heritageSpray, pearls: heritagePearls, seal: heritageSeal },
    ornament: "lotus", hero: "panel", dark: true, petals: ["#f3d27c", "#fdf0c8", "#d9574c"],
  },
  angkor: {
    name: "Angkor Sunrise", note: "Angkor Wat against the rising sun, coral champei flowers", group: "khmer",
    backdrop: { sky: sunrise, skyline: angkorSkyline },
    art: { envelopeBack: angkorEnvelopeBack, envelopeFront: angkorEnvelopeFront, spray: angkorSpray, pearls: angkorPearls, seal: angkorSeal }, crest: angkorCrest,
    ornament: "kbach", hero: "gable", dark: true, petals: ["#f8b98f", "#ffe9c9", "#e8874f"],
  },
  moonlight: {
    name: "Angkor Moonlight", note: "The temple under a full moon, white champei flowers", group: "khmer",
    backdrop: { sky: moonrise, skyline: moonlightSkyline },
    art: { envelopeBack: moonlightEnvelopeBack, envelopeFront: moonlightEnvelopeFront, spray: moonlightSpray, pearls: moonlightPearls, seal: moonlightSeal }, crest: moonlightCrest,
    ornament: "kbach", hero: "gable", dark: true, petals: ["#ece8fb", "#ffffff", "#f3df9e"], grade: "saturate(0.9) brightness(1.02)",
  },
  sandstone: {
    name: "Angkor Sandstone", note: "The temple drawn in soft gold on ivory", group: "khmer",
    backdrop: { sky: "linear-gradient(#fdf8ee, #f8edd6 60%, #f1ddb6)", skyline: sandstoneSkyline },
    art: { envelopeBack: sandstoneEnvelopeBack, envelopeFront: sandstoneEnvelopeFront, spray: sandstoneSpray, pearls: sandstonePearls, seal: sandstoneSeal }, crest: sandstoneCrest,
    ornament: "kbach", hero: "gable", petals: ["#f1dfb6", "#fffaf0", "#dcbf86"],
  },
  silk: {
    name: "Royal Silk", note: "Plum silk woven with gold, as worn on the wedding day", group: "khmer",
    backdrop: { satin: silkBrocade },
    art: { envelopeBack: silkEnvelopeBack, envelopeFront: silkEnvelopeFront, spray: silkSpray, pearls: silkPearls, seal: silkSeal }, crest: silkCrest,
    ornament: "kbach", hero: "gable", dark: true, petals: ["#f5cfe0", "#fff4e6", "#e3b95e"],
  },
};

/** Invitations published before templates existed have none, and are Royal Luxury. */
export const templateOf = (key: string | undefined): Template => templates[key ?? "royal"] ?? templates.royal;
