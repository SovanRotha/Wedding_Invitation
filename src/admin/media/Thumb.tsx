import Image from "next/image";
import type { Media } from "../types";

/** Fills its positioned parent. */
export function Thumb({ media, sizes = "200px" }: { media: Media; sizes?: string }) {
  return (
    <Image
      src={media.url}
      alt={media.alt.en || media.alt.km || media.filename}
      fill
      sizes={sizes}
      className="object-cover"
      style={{ objectPosition: `${media.focus_x}% ${media.focus_y}%`, backgroundColor: media.color }}
    />
  );
}
