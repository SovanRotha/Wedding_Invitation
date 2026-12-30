"use client";

import { Share2 } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Reveal } from "@/components/ui/Reveal";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useUi, useWedding } from "@/site/SiteProvider";

/** Gifts on one leaf, sharing on the other. */
export function GiftAndShare() {
  const { t } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const hasGifts = wedding.giftAccounts.length > 0;
  return (
    <section className="paper bg-cream py-20 sm:py-28">
      <div className={`mx-auto grid max-w-6xl gap-20 px-6 sm:px-10 lg:gap-0 ${hasGifts ? "lg:grid-cols-2" : "justify-center"}`}>
        {hasGifts && <Reveal className="lg:border-r lg:border-gold/50 lg:pr-20">
          <h2 className="text-4xl leading-tight sm:text-5xl lang-h3">{t(ui.giftTitle)}</h2>
          <p className="mt-5 max-w-md text-ink/85">{t(ui.giftBody)}</p>
          <ul className="mt-7">
            {wedding.giftAccounts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-t border-gold/50 py-5">
                <div>
                  <p className="text-base text-ink/85">
                    {a.bank} · {a.currency}
                  </p>
                  <p className="font-display text-[1.75rem] leading-tight lining-nums">{a.number}</p>
                  <p className="text-base">{a.holder}</p>
                </div>
                <CopyButton value={a.number.replace(/\s/g, "")} label={t(ui.copyNumber)} />
              </li>
            ))}
          </ul>
        </Reveal>}
        <Reveal delay={0.1} className={hasGifts ? "lg:pl-20" : ""}>
          <ShareInvitation />
        </Reveal>
      </div>
    </section>
  );
}

function ShareInvitation() {
  const { t } = useLanguage();
  const wedding = useWedding();
  const ui = useUi();
  const [url, setUrl] = useState("");
  const [canShare, setCanShare] = useState(false);

  // Always the general invitation, never the guest's own personal link.
  useEffect(() => {
    setUrl(`${location.origin}/`);
    setCanShare(typeof navigator.share === "function");
  }, []);

  const title = `${t(wedding.groom.name)} & ${t(wedding.bride.name)}`;
  const encoded = encodeURIComponent(url);
  const networks = [
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encoded}` },
    { name: "Telegram", href: `https://t.me/share/url?url=${encoded}&text=${encodeURIComponent(title)}` },
    { name: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}` },
  ];

  return (
    <>
      <h2 className="text-4xl leading-tight sm:text-5xl lang-h3">{t(ui.shareTitle)}</h2>
      <p className="mt-5 max-w-md text-ink/85">{t(ui.shareBody)}</p>
      <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-center">
        <div className="size-48 shrink-0 bg-white p-2 shadow-paper">
          <div className="grid size-full place-items-center border border-gold/60 p-3">
            {url && <QRCodeSVG value={url} title={t(ui.qrLabel)} fgColor="#33291F" bgColor="#FFFFFF" level="M" className="size-full" />}
          </div>
        </div>
        <div className="flex flex-col items-start gap-1">
          {canShare && (
            <Button className="mb-3" onClick={() => navigator.share({ title, url }).catch(() => {})}>
              <Share2 className="size-4" strokeWidth={1.5} aria-hidden="true" />
              {t(ui.share)}
            </Button>
          )}
          <div className="flex flex-wrap gap-x-5">
            {networks.map((n) => (
              <a key={n.name} href={n.href} target="_blank" rel="noreferrer" className="flex min-h-11 items-center text-base underline decoration-gold decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink">
                {n.name}
              </a>
            ))}
          </div>
          <CopyButton value={url} label={t(ui.copyLink)} />
        </div>
      </div>
    </>
  );
}
