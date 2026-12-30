"use client";

import { ImageUp } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { admin, messageOf } from "../api";
import { fileSize } from "../format";
import type { MediaCategory, MediaDetails } from "../types";
import { Button } from "../ui";

export const ACCEPT = ".jpg,.jpeg,.png,.webp";
export const MAX_BYTES = 15 * 1024 * 1024;
const AT_ONCE = 3;

/** A quick check before sending. Laravel checks the contents again. */
export function problemWith(file: File): string | null {
  if (!/\.(jpe?g|png|webp)$/i.test(file.name)) return "Only JPG, PNG and WebP images can be uploaded.";
  if (file.size > MAX_BYTES) return `This file is ${fileSize(file.size)}. The limit is ${fileSize(MAX_BYTES)}.`;
  return null;
}

interface Item {
  id: number;
  file: File;
  preview: string;
  progress: number;
  state: "waiting" | "sending" | "done" | "failed";
  error?: string;
}

let nextId = 0;

/** Drop files anywhere on the panel, or choose them. Uploads run a few at a time. */
export function Uploader({ category, onUploaded }: { category: MediaCategory; onUploaded: (media: MediaDetails) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const started = useRef(new Set<number>());
  const previews = useRef<string[]>([]);
  useEffect(() => () => previews.current.forEach((url) => URL.revokeObjectURL(url)), []);

  const change = useCallback((id: number, next: Partial<Item>) => setItems((list) => list.map((item) => (item.id === id ? { ...item, ...next } : item))), []);

  const add = (files: Iterable<File>) => {
    const fresh = Array.from(files, (file): Item => {
      const error = problemWith(file) ?? undefined;
      const preview = error ? "" : URL.createObjectURL(file);
      if (preview) previews.current.push(preview);
      return { id: ++nextId, file, preview, progress: 0, state: error ? "failed" : "waiting", error };
    });
    setItems((list) => [...list.filter((item) => item.state !== "done"), ...fresh]);
  };

  useEffect(() => {
    const sending = items.filter((item) => item.state === "sending").length;
    for (const item of items.filter((i) => i.state === "waiting" && !started.current.has(i.id)).slice(0, AT_ONCE - sending)) {
      started.current.add(item.id);
      change(item.id, { state: "sending" });
      admin
        .upload<{ data: MediaDetails }>("/media", { file: item.file, category }, (progress) => change(item.id, { progress }))
        .then(({ data }) => {
          change(item.id, { state: "done", progress: 1 });
          onUploaded(data);
        })
        .catch((error) => change(item.id, { state: "failed", error: messageOf(error) }));
    }
  }, [items, category, change, onUploaded]);

  const retry = (item: Item) => {
    started.current.delete(item.id);
    change(item.id, { state: "waiting", progress: 0, error: undefined });
  };

  const drop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    add(event.dataTransfer.files);
  };

  const active = items.filter((item) => item.state === "waiting" || item.state === "sending").length;
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOver(false)}
      onDrop={drop}
      className={`mb-6 border border-dashed p-6 text-center transition-colors ${over ? "border-gold-dark bg-gold/20" : "border-gold-dark/50 bg-white"}`}
    >
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:text-left">
        <ImageUp className="size-8 shrink-0 text-bronze" strokeWidth={1.1} aria-hidden="true" />
        <div className="flex-1">
          <p className="font-display text-xl leading-snug">{over ? "Drop to upload" : "Drag photographs here"}</p>
          <p className="text-sm text-ink/65">JPG, PNG or WebP, up to 15 MB each</p>
        </div>
        <Button variant="line" onClick={() => input.current?.click()}>
          Choose files
        </Button>
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          aria-label="Choose photographs to upload"
          className="hidden"
          onChange={(e) => {
            add(e.target.files ?? []);
            e.target.value = "";
          }}
        />
      </div>
      {items.length > 0 && (
        <>
          <p role="status" className="sr-only">
            {active ? `${active} uploading` : "Uploads finished"}
          </p>
          <ul className="mt-5 grid gap-3 text-left sm:grid-cols-2">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 border border-gold/30 bg-ivory p-2">
                {/* A local preview, so next/image has nothing to optimise. */}
                {item.preview ? <img src={item.preview} alt="" className="size-12 shrink-0 object-cover" /> : <span className="size-12 shrink-0 bg-cream" />}
                <div className="min-w-0 flex-1 text-sm">
                  <p className="truncate">{item.file.name}</p>
                  {item.state === "failed" ? (
                    <p className="text-[#8a3224]">{item.error}</p>
                  ) : (
                    <div role="progressbar" aria-label={`Uploading ${item.file.name}`} aria-valuenow={Math.round(item.progress * 100)} className="mt-1.5 h-1 bg-gold/25">
                      <div className="h-full origin-left bg-gold-dark transition-transform" style={{ transform: `scaleX(${item.progress})` }} />
                    </div>
                  )}
                </div>
                <span className="shrink-0 pr-1 text-sm text-ink/65">
                  {item.state === "failed" ? (
                    !problemWith(item.file) && (
                      <button type="button" className="min-h-11 px-2 text-bronze underline underline-offset-4" onClick={() => retry(item)}>
                        Retry
                      </button>
                    )
                  ) : item.state === "done" ? (
                    "Done"
                  ) : item.progress >= 1 ? (
                    "Saving…"
                  ) : (
                    `${Math.round(item.progress * 100)}%`
                  )}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
