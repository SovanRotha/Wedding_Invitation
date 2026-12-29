import type { Metadata } from "next";
import { LinkMaker } from "@/components/LinkMaker";

export const metadata: Metadata = { title: "Personal invitation links" };

/** For the couple: turn a guest's name into a link and printable QR code. */
export default function LinksPage() {
  return <LinkMaker />;
}
