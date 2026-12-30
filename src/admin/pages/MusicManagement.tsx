"use client";

import { admin } from "../api";
import { Collection } from "../Collection";
import { fileSize, plain } from "../format";
import type { DraftText, TrackRow } from "../types";
import { Badge, BilingualField, PageHeader, Select, TextField } from "../ui";

interface TrackDraft {
  title: DraftText;
  kind: "youtube" | "file";
  youtube_id: string;
  file: File | null;
}

/** Accepts a video ID or any usual YouTube address. */
const youTubeId = (input: string) => input.trim().match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1] ?? input.trim();

export function MusicManagement() {
  return (
    <>
      <PageHeader title="Music Management" intro="The song that begins when a guest opens the invitation. Switch on the one to play; with none on, the website is silent." />
      <Collection<TrackRow, TrackDraft>
        path="/tracks"
        noun="song"
        empty="No songs yet"
        toggle={{ field: "is_active", label: "Play this song" }}
        name={(row) => plain(row.title)}
        summary={(row) => (
          <div className="py-1">
            <p className="font-display text-lg leading-snug">
              {plain(row.title)} {row.is_active && <Badge tone="gold">Playing</Badge>}
            </p>
            {row.kind === "youtube" ? (
              <a href={`https://www.youtube.com/watch?v=${row.youtube_id}`} target="_blank" rel="noreferrer" className="text-sm text-bronze underline underline-offset-4">
                YouTube video
              </a>
            ) : (
              <audio controls preload="none" src={row.url ?? undefined} aria-label={plain(row.title)} className="mt-1 h-9 w-full max-w-xs" />
            )}
          </div>
        )}
        deleteNote="An uploaded audio file is removed from storage. This cannot be undone."
        draft={(row) => ({ title: row?.title ?? null, kind: row?.kind ?? "youtube", youtube_id: row?.youtube_id ?? "", file: null })}
        payload={({ title, kind, youtube_id }) => ({ title, ...(kind === "youtube" && { youtube_id: youTubeId(youtube_id) }) })}
        create={({ title, kind, youtube_id, file }, onProgress) =>
          admin.upload("/tracks", { "title[en]": title?.en ?? "", "title[km]": title?.km ?? "", kind, ...(kind === "youtube" ? { youtube_id: youTubeId(youtube_id) } : file ? { file } : {}) }, onProgress)
        }
        form={({ values, set, error, isNew }) => (
          <>
            {isNew && (
              <Select label="Source" value={values.kind} onChange={(e) => set({ kind: e.target.value as TrackDraft["kind"] })}>
                <option value="youtube">YouTube video, shown on the page</option>
                <option value="file">Audio file, played in the background</option>
              </Select>
            )}
            <BilingualField label="Title" value={values.title} maxLength={160} errors={(l) => error(`title.${l}`)} onChange={(title) => set({ title })} />
            {values.kind === "youtube" ? (
              <TextField label="YouTube link" placeholder="https://youtu.be/…" value={values.youtube_id} error={error("youtube_id") && "Please paste a link to a YouTube video."} onChange={(e) => set({ youtube_id: e.target.value })} />
            ) : (
              isNew && (
                <TextField
                  label="Audio file"
                  type="file"
                  accept=".mp3,.m4a,.ogg"
                  hint={values.file ? `${values.file.name}, ${fileSize(values.file.size)}` : "MP3, M4A or OGG, up to 15 MB. Please use music you have permission to share."}
                  error={error("file")}
                  onChange={(e) => set({ file: e.target.files?.[0] ?? null })}
                />
              )
            )}
          </>
        )}
      />
    </>
  );
}
