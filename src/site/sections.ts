import type { SectionKey, WeddingContent } from "@/lib/types";

/** Leaves out sections that have nothing to show yet. */
export function sectionsToShow(content: WeddingContent): SectionKey[] {
  const hasContent: Partial<Record<SectionKey, boolean>> = {
    song: content.music?.kind === "youtube",
    story: content.story.length > 0,
    countdown: content.date !== null,
    details: content.events.length > 0 || content.schedule.length > 0,
    gallery: content.gallery.length > 0,
    location: content.venues.length > 0,
  };
  return content.sections.filter((key) => hasContent[key] !== false);
}
