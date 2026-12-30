import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import { getSite } from "@/lib/site.server";
import { ClosedDoor, SiteShell } from "@/site/SiteShell";

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSite();
  if (!site?.online) return {};
  const { groom, bride, date, venues, photos } = site.content;
  const locale = site.settings.defaultLanguage;
  const name = (text: { en: string; km: string }) => text[locale] || text.en || text.km;
  const title = `${name(groom.name)} & ${name(bride.name)} are getting married`;
  const description = `You are invited. ${[formatDate(date, "en"), venues[0] && name(venues[0].name)].filter(Boolean).join(", ")}.`;
  const share = photos.share ?? photos.hero;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: share ? [{ url: share.src, width: share.width, height: share.height }] : [] },
    twitter: { card: "summary_large_image" },
  };
}

export async function generateViewport(): Promise<Viewport> {
  const site = await getSite();
  return { themeColor: site?.online ? site.content.appearance.colors.ivory : "#F9F5EC", viewportFit: "cover" };
}

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const site = await getSite();
  if (!site?.online) return <ClosedDoor message={site?.message} waking={!site} />;
  return <SiteShell site={site}>{children}</SiteShell>;
}
