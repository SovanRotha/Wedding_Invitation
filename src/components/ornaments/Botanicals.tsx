import Image from "next/image";
import pearls from "@/assets/botanical/pearls.webp";
import seal from "@/assets/botanical/seal.webp";
import spray from "@/assets/botanical/white-spray.webp";
import satin from "@/assets/photos/satin.jpg";

const turns = { bl: "", br: "-scale-x-100", tl: "-scale-y-100", tr: "-scale-100" };

interface SprayProps {
  /** The corner the roses nestle into; the baby's breath reaches away from it. */
  corner: keyof typeof turns;
  /** Position and width. */
  className?: string;
  eager?: boolean;
}

/** Cream roses, gilded daisies and baby's breath. */
export function Spray({ corner, className = "", eager = false }: SprayProps) {
  return (
    <Image
      src={spray}
      alt=""
      sizes="(min-width: 1024px) 420px, 50vw"
      loading={eager ? "eager" : "lazy"}
      className={`pointer-events-none absolute h-auto max-w-none select-none ${turns[corner]} ${className}`}
    />
  );
}

export function Pearls({ className = "" }: { className?: string }) {
  return <Image src={pearls} alt="" sizes="280px" className={`pointer-events-none absolute h-auto max-w-none select-none ${className}`} />;
}

/** Champagne satin, filling its nearest positioned parent. */
export function Satin({ eager = false, className = "" }: { eager?: boolean; className?: string }) {
  return <Image src={satin} alt="" fill sizes="100vw" placeholder="blur" loading={eager ? "eager" : "lazy"} className={`pointer-events-none select-none object-cover ${className}`} />;
}

/** Gold wax, pressed with a sprig. */
export function WaxSeal({ className = "" }: { className?: string }) {
  return <Image src={seal} alt="" sizes="200px" loading="eager" className={`h-auto select-none ${className}`} />;
}
