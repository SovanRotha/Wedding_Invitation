import Image, { type ImageProps } from "next/image";
import type { Photo } from "@/lib/types";

type PhotoImageProps = Omit<ImageProps, "src" | "width" | "height" | "placeholder"> & { photo: Photo };

/** A media library image: sized, focused, and holding its place in its own colour while it loads. */
export function PhotoImage({ photo, fill, style, ...props }: PhotoImageProps) {
  const size = fill ? { fill } : { width: photo.width, height: photo.height };
  return <Image src={photo.src} {...size} style={{ objectPosition: photo.focus, backgroundColor: photo.color, ...style }} {...props} />;
}
