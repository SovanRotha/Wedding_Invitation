"use client";

import { ArrowLeft, ArrowRight, Eye, EyeOff, GripVertical, Pencil, Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { admin, messageOf } from "../api";
import { useToast } from "../feedback";
import { useResource } from "../hooks";
import { MediaEditor } from "../media/MediaEditor";
import { MediaMultiPicker } from "../media/MediaPicker";
import { Thumb } from "../media/Thumb";
import { SectionCopy } from "../SectionCopy";
import type { GalleryRow, Media } from "../types";
import { Button, Empty, Failed, IconButton, Loading, PageHeader } from "../ui";

export function PhotoGallery() {
  const toast = useToast();
  const { data, error, reload, setData } = useResource<{ data: GalleryRow[] }>("/gallery-photos");
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [dragging, setDragging] = useState<number | null>(null);
  const before = useRef("");
  const rows = data?.data ?? [];
  const setRows = (next: GalleryRow[]) => setData((d) => ({ ...d, data: next }));

  const attempt = async (work: () => Promise<unknown>, success?: string) => {
    try {
      await work();
      if (success) toast(success);
    } catch (e) {
      toast(messageOf(e), "error");
      void reload();
    }
  };
  const saveOrder = (next: GalleryRow[]) => attempt(() => admin.put("/gallery-photos/order", { ids: next.map((r) => r.id) }));
  const shift = (from: number, to: number) => {
    const next = [...rows];
    const [row] = next.splice(from, 1);
    next.splice(to, 0, row);
    setRows(next);
    return next;
  };

  const add = async (picked: Media[]) => {
    setPicking(false);
    await attempt(async () => {
      const { data: next } = await admin.post<{ data: GalleryRow[] }>("/gallery-photos", { media_ids: picked.map((m) => m.id) });
      setRows(next);
    }, "Added to the gallery draft.");
  };

  return (
    <>
      <PageHeader title="Photo Gallery" intro="The album in “Moments we keep”. On the website, photographs run down each column in this order.">
        <Button icon={Plus} onClick={() => setPicking(true)}>
          Add photographs
        </Button>
      </PageHeader>
      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : rows.length === 0 ? (
        <Empty title="The album is empty">
          <Button icon={Plus} onClick={() => setPicking(true)}>
            Add photographs
          </Button>
        </Empty>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {rows.map((row, i) => {
            const name = row.media.alt.en || row.media.alt.km || row.media.filename;
            return (
              <li
                key={row.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  before.current = rows.map((r) => r.id).join();
                  setDragging(row.id);
                }}
                onDragOver={(e) => {
                  if (dragging === null) return;
                  e.preventDefault();
                  const from = rows.findIndex((r) => r.id === dragging);
                  if (from !== i) shift(from, i);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  if (rows.map((r) => r.id).join() !== before.current) void saveOrder(rows);
                }}
                className={`border bg-white p-1.5 ${dragging === row.id ? "border-gold-dark opacity-50" : "border-gold/35"}`}
              >
                <div className={`relative aspect-square cursor-grab overflow-hidden bg-cream ${row.is_published ? "" : "opacity-40"}`}>
                  <Thumb media={row.media} sizes="(min-width: 1024px) 260px, 45vw" />
                  <GripVertical aria-hidden="true" className="absolute left-1.5 top-1.5 size-5 text-white drop-shadow max-sm:hidden" strokeWidth={1.5} />
                </div>
                <p className="truncate px-1 pt-2 text-[0.9375rem]">
                  {name}
                  {!row.is_published && <span className="text-ink/65"> (hidden)</span>}
                </p>
                <div className="flex flex-wrap justify-between">
                  <IconButton label={`Move ${name} earlier`} icon={ArrowLeft} disabled={i === 0} onClick={() => saveOrder(shift(i, i - 1))} className="!size-9" />
                  <IconButton label={`Edit ${name}`} icon={Pencil} onClick={() => setEditing(row.media.id)} className="!size-9" />
                  <IconButton
                    label={`${row.is_published ? "Hide" : "Show"} ${name}`}
                    icon={row.is_published ? Eye : EyeOff}
                    onClick={() => {
                      setRows(rows.map((r) => (r.id === row.id ? { ...r, is_published: !row.is_published } : r)));
                      void attempt(() => admin.patch(`/gallery-photos/${row.id}`, { is_published: !row.is_published }));
                    }}
                    className="!size-9"
                  />
                  <IconButton
                    label={`Take ${name} out of the gallery`}
                    icon={X}
                    onClick={() =>
                      attempt(async () => {
                        await admin.delete(`/gallery-photos/${row.id}`);
                        setRows(rows.filter((r) => r.id !== row.id));
                      }, "Removed from the gallery. It is still in the Media Library.")
                    }
                    className="!size-9"
                  />
                  <IconButton label={`Move ${name} later`} icon={ArrowRight} disabled={i === rows.length - 1} onClick={() => saveOrder(shift(i, i + 1))} className="!size-9" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <div className="mt-8">
        <SectionCopy texts={[{ key: "galleryTitle", label: "Heading" }, { key: "galleryIntro", label: "Introduction", rows: 2 }]} />
      </div>
      <MediaMultiPicker open={picking} title="Add to the gallery" uploadTo="gallery" action="Add to gallery" onClose={() => setPicking(false)} onPick={add} />
      {editing !== null && (
        <MediaEditor
          id={editing}
          onClose={() => setEditing(null)}
          onChanged={(media) => setData((d) => ({ ...d, data: d.data.map((r) => (r.media.id === media.id ? { ...r, media } : r)) }))}
          onDeleted={() => void reload()}
        />
      )}
    </>
  );
}
