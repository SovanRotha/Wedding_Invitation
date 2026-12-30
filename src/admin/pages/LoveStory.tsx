"use client";

import { Collection } from "../Collection";
import { plain } from "../format";
import { MediaField } from "../media/MediaPicker";
import { Thumb } from "../media/Thumb";
import { SectionCopy } from "../SectionCopy";
import type { ChapterRow } from "../types";
import { BilingualField, PageHeader } from "../ui";

export function LoveStory() {
  return (
    <>
      <PageHeader title="Love Story" intro="The chapters of your timeline, from top to bottom. Drag to reorder." />
      <Collection<ChapterRow, Pick<ChapterRow, "date_label" | "title" | "body" | "media">>
        path="/story-chapters"
        noun="chapter"
        empty="Your story starts here"
        name={(row) => plain(row.title)}
        summary={(row) => (
          <div className="flex items-center gap-4">
            <div className="relative size-14 shrink-0 overflow-hidden bg-cream">{row.media && <Thumb media={row.media} sizes="56px" />}</div>
            <div className="min-w-0">
              <p className="truncate font-display text-lg leading-snug">{plain(row.title)}</p>
              <p className="text-sm text-ink/70">{plain(row.date_label)}</p>
            </div>
          </div>
        )}
        draft={(row) => ({ date_label: row?.date_label ?? null, title: row?.title ?? null, body: row?.body ?? null, media: row?.media ?? null })}
        payload={({ media, ...rest }) => ({ ...rest, media_id: media?.id ?? null })}
        form={({ values, set, error }) => (
          <>
            <BilingualField label="Date" hint="Written as you like: “March 2021”, or “2022 – 2025”." value={values.date_label} maxLength={80} errors={(l) => error(`date_label.${l}`)} onChange={(date_label) => set({ date_label })} />
            <BilingualField label="Title" value={values.title} maxLength={120} errors={(l) => error(`title.${l}`)} onChange={(title) => set({ title })} />
            <BilingualField label="Story" rows={6} value={values.body} maxLength={2000} errors={(l) => error(`body.${l}`)} onChange={(body) => set({ body })} />
            <div className="max-w-xs">
              <MediaField label="Photograph" value={values.media} uploadTo="story" onChange={(media) => set({ media })} />
            </div>
          </>
        )}
      />
      <div className="mt-8">
        <SectionCopy texts={[{ key: "storyTitle", label: "Heading" }, { key: "storyIntro", label: "Introduction", rows: 2 }]} />
      </div>
    </>
  );
}
