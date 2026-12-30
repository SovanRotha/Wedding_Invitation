import {
  Allura, Cinzel, Cormorant_Garamond, EB_Garamond, Great_Vibes, Lato, Marcellus, Moul, Noto_Serif_Khmer, Parisienne, Pinyon_Script, Playfair_Display, Source_Sans_3,
} from "next/font/google";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300", "400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant" });
const lato = Lato({ subsets: ["latin"], weight: ["400"], variable: "--font-lato" });
const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel" });
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-vibes" });

// Alternatives offered in Website Appearance. A browser downloads one only when the page uses it.
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-playfair", preload: false });
const garamond = EB_Garamond({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-garamond", preload: false });
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", preload: false });
const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-marcellus", preload: false });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", preload: false });
const parisienne = Parisienne({ subsets: ["latin"], weight: "400", variable: "--font-parisienne", preload: false });
const allura = Allura({ subsets: ["latin"], weight: "400", variable: "--font-allura", preload: false });

// Downloaded only when Khmer text is on the page, thanks to unicode-range.
const khmer = Noto_Serif_Khmer({ subsets: ["khmer"], variable: "--font-khmer", preload: false });
const moul = Moul({ subsets: ["khmer"], weight: "400", variable: "--font-moul", preload: false });

export const fontVariables = [cormorant, cinzel, lato, vibes, playfair, garamond, sourceSans, marcellus, pinyon, parisienne, allura, khmer, moul]
  .map((font) => font.variable)
  .join(" ");
