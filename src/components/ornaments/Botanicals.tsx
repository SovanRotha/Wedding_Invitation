"use client";

import Image, { type StaticImageData } from "next/image";
import { PhotoImage } from "@/components/ui/PhotoImage";
import { useTemplate, useWedding } from "@/site/SiteProvider";
import type { Template } from "@/site/templates";

const turns = { bl: "", br: "-scale-x-100", tl: "-scale-y-100", tr: "-scale-100" };

interface SprayProps {
  /** The corner the roses nestle into; the baby's breath reaches away from it. */
  corner: keyof typeof turns;
  /** Position and width. */
  className?: string;
  eager?: boolean;
}

/** Roses, gilded daisies and baby's breath. */
export function Spray({ corner, className = "", eager = false }: SprayProps) {
  const { spray } = useTemplate().art;
  return (
    <Image
      src={spray}
      alt=""
      sizes="(min-width: 1024px) 420px, 50vw"
      loading={eager ? "eager" : "lazy"}
      className={`decor-flowers pointer-events-none absolute h-auto max-w-none select-none ${turns[corner]} ${className}`}
    />
  );
}

export function Pearls({ className = "" }: { className?: string }) {
  const { pearls } = useTemplate().art;
  return <Image src={pearls} alt="" sizes="280px" className={`decor-pearls pointer-events-none absolute h-auto max-w-none select-none ${className}`} />;
}

/** A template's cloth, or its sky with Angkor Wat on the horizon. Fills its nearest positioned parent. */
export function Backdrop({ backdrop, eager = false, unit = "max(1vw, 0.6rem)", sizes = "100vw" }: { backdrop: Template["backdrop"]; eager?: boolean; unit?: string; sizes?: string }) {
  const loading = eager ? "eager" : "lazy";
  if ("satin" in backdrop) return <Image src={backdrop.satin} alt="" fill sizes={sizes} loading={loading} placeholder="blur" className="pointer-events-none select-none object-cover" />;
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 block overflow-hidden" style={{ "--u": unit, background: backdrop.sky } as React.CSSProperties}>
      <Skyline image={backdrop.skyline} loading={loading} sizes={sizes === "100vw" ? "max(100vw, 960px)" : sizes} />
    </span>
  );
}

/** Angkor Wat and its reflection, along the foot of the nearest positioned parent. */
export function Skyline({ image, loading = "lazy", sizes = "max(100vw, 960px)" }: { image: StaticImageData; loading?: "eager" | "lazy"; sizes?: string }) {
  return <Image src={image} alt="" sizes={sizes} loading={loading} className="pointer-events-none absolute bottom-0 left-1/2 h-auto w-[calc(100*var(--u,max(1vw,0.6rem)))] max-w-none -translate-x-1/2 select-none" />;
}

/** The template's backdrop, or the background image chosen in the dashboard. */
export function Satin({ eager = false }: { eager?: boolean }) {
  const { background } = useWedding().appearance;
  const { backdrop } = useTemplate();
  if (!background) return <Backdrop backdrop={backdrop} eager={eager} />;
  return <PhotoImage photo={background} alt="" fill sizes="100vw" loading={eager ? "eager" : "lazy"} className="pointer-events-none select-none object-cover" />;
}

/** Wax, pressed with a sprig. */
export function WaxSeal({ className = "" }: { className?: string }) {
  const { seal } = useTemplate().art;
  return <Image src={seal} alt="" sizes="200px" loading="eager" className={`h-auto select-none ${className}`} />;
}
