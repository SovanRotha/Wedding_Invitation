import { Cinzel, Cormorant_Garamond, Great_Vibes, Lato, Moul, Noto_Serif_Khmer } from "next/font/google";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });
const lato = Lato({ subsets: ["latin"], weight: ["400"], variable: "--font-lato" });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel" });
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-vibes" });

// Downloaded only when Khmer text is on the page, thanks to unicode-range.
const khmer = Noto_Serif_Khmer({ subsets: ["khmer"], variable: "--font-khmer", preload: false });
const moul = Moul({ subsets: ["khmer"], weight: "400", variable: "--font-moul", preload: false });

export const fontVariables = [cormorant, cinzel, lato, vibes, khmer, moul].map((font) => font.variable).join(" ");
