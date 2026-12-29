import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import heroPhoto from "@/assets/photos/veil.jpg";
import { wedding } from "@/data/wedding";
import { LanguageProvider } from "@/i18n/LanguageProvider";
import { formatDate } from "@/lib/format";
import { fontVariables } from "./fonts";
import "./globals.css";

const title = `${wedding.groom.name.en} & ${wedding.bride.name.en} are getting married`;
const description = `You are invited. ${formatDate(wedding.date, "en")}, ${wedding.venue.name.en}.`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title,
  description,
  openGraph: { title, description, type: "website", images: [{ url: heroPhoto.src, width: heroPhoto.width, height: heroPhoto.height }] },
  twitter: { card: "summary_large_image" },
  // A private event: keep it out of search results.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#F9F5EC", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
