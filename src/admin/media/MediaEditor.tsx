"use client";

import { Crop as CropIcon, Replace, Trash2, Undo2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { admin, ApiError, messageOf } from "../api";
import { useConfirm, useToast } from "../feedback";
import { fileSize } from "../format";
import { useResource } from "../hooks";
import type { Crop, Media, MediaCategory, MediaDetails } from "../types";
import { BilingualField, Button, Dialog, Failed, Loading, Select } from "../ui";
import { categories } from "./categories";
import { Cropper } from "./Cropper";
import { ACCEPT, problemWith } from "./Uploader";

interface MediaEditorProps {
  id: number;
  onClose: () => void;
  onChanged: (media: Media) => void;
  onDeleted?: (id: number) => void;
}

/** Describe, reposition, crop, replace or delete one image. */
export function MediaEditor({ id, onClose, onChanged, onDeleted }: MediaEditorProps) {
  const { data, error, reload } = useResource<{ data: MediaDetails }>(`/media/${id}`);
  return (
    <Dialog open onClose={onClose} title="Photograph" size="lg">
      {data ? <Editor key={data.data.id} initial={data.data} onClose={onClose} onChanged={onChanged} onDeleted={onDeleted} /> : error ? <Failed message={error} retry={reload} /> : <Loading />}
    </Dialog>
  );
}

function Editor({ initial, onClose, onChanged, onDeleted }: Omit<MediaEditorProps, "id"> & { initial: MediaDetails }) {
  const toast = useToast();
  const confirm = useConfirm();
  const file = useRef<HTMLInputElement>(null);
  const [media, setMedia] = useState(initial);
  const [alt, setAlt] = useState({ en: initial.alt.en ?? "", km: initial.alt.km ?? "" });
  const [category, setCategory] = useState(initial.category);
  const [focus, setFocus] = useState({ x: initial.focus_x, y: initial.focus_y });
  const [cropping, setCropping] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => setFocus({ x: media.focus_x, y: media.focus_y }), [media.focus_x, media.focus_y]);

  const act = async (work: () => Promise<{ data: MediaDetails }>, success: string) => {
    setBusy(true);
    try {
      const { data } = await work();
      setMedia(data);
      onChanged(data);
      toast(success);
      return true;
    } catch (error) {
      toast(messageOf(error), "error");
      return false;
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const save = async () => {
    const saved = await act(() => admin.patch(`/media/${media.id}`, { alt, category, focus_x: focus.x, focus_y: focus.y }), "Photograph saved.");
    if (saved) onClose();
  };

  const replace = async (picked: File) => {
    const problem = problemWith(picked);
    if (problem) return toast(problem, "error");
    setProgress(0);
    await act(() => admin.upload(`/media/${media.id}/file`, { file: picked }, setProgress), "Photograph replaced everywhere it is used.");
  };

  const crop = async (area: Crop) => {
    if (await act(() => admin.put(`/media/${media.id}/crop`, area), "Photograph cropped.")) setCropping(false);
  };

  const remove = async () => {
    const usages = media.usages;
    const yes = await confirm({
      title: "Delete this photograph?",
      body: usages.length ? (
        <>
          <p>It will disappear from the website straight away. It is used in:</p>
          <ul className="mt-2 list-disc pl-5">
            {usages.map((use) => (
              <li key={use}>{use}</li>
            ))}
          </ul>
        </>
      ) : (
        "The file will be removed from storage. This cannot be undone."
      ),
      action: "Delete photograph",
    });
    if (!yes) return;
    setBusy(true);
    try {
      await admin.delete(`/media/${media.id}${usages.length ? "?force=1" : ""}`);
      toast("Photograph deleted.");
      onDeleted?.(media.id);
      onClose();
    } catch (error) {
      // Someone began using it since this window opened: show where, and let them decide again.
      if (error instanceof ApiError && error.status === 409) setMedia({ ...media, usages: error.body.usages as string[] });
      toast(messageOf(error), "error");
      setBusy(false);
    }
  };

  if (cropping) return <Cropper src={media.original_url} initial={media.crop} busy={busy} onApply={crop} onCancel={() => setCropping(false)} />;

  const place = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const part = (value: number, start: number, length: number) => Math.round(Math.min(100, Math.max(0, ((value - start) / length) * 100)));
    setFocus({ x: part(event.clientX, box.left, box.width), y: part(event.clientY, box.top, box.height) });
  };
  const nudge = (event: KeyboardEvent) => {
    const [dx, dy] = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[event.key] ?? [0, 0];
    if (!dx && !dy) return;
    event.preventDefault();
    setFocus((f) => ({ x: Math.min(100, Math.max(0, f.x + dx)), y: Math.min(100, Math.max(0, f.y + dy)) }));
  };
  const position = `${focus.x}% ${focus.y}%`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <div className="grid place-items-center bg-cream p-3">
          <div
            role="application"
            tabIndex={0}
            aria-label={`Focus point at ${focus.x}% across and ${focus.y}% down. Arrow keys move it.`}
            className="relative cursor-crosshair touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              place(e);
            }}
            onPointerMove={(e) => e.buttons && place(e)}
            onKeyDown={nudge}
          >
            <Image src={media.url} alt={alt.en || media.filename} width={media.width} height={media.height} sizes="600px" draggable={false} className="block max-h-[52vh] w-auto max-w-full select-none" />
            <span aria-hidden="true" className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-gold-dark/70 shadow-[0_0_0_1px_rgb(51_41_31/.5)]" style={{ left: `${focus.x}%`, top: `${focus.y}%` }} />
          </div>
        </div>
        <p className="mt-3 text-sm text-ink/70">Click the most important spot. It stays in view wherever the website trims the photograph.</p>
        <div aria-hidden="true" className="mt-3 flex items-end gap-3">
          {["aspect-[4/5] w-20", "aspect-square w-24", "aspect-[3/2] w-36", "aspect-[16/6] w-44 max-sm:hidden"].map((shape) => (
            <div key={shape} className={`relative overflow-hidden bg-cream ${shape}`}>
              <Image src={media.url} alt="" fill sizes="180px" className="object-cover" style={{ objectPosition: position }} />
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap gap-2">
          <Button variant="line" icon={CropIcon} disabled={busy} onClick={() => setCropping(true)}>
            Crop
          </Button>
          {media.crop && (
            <Button variant="line" icon={Undo2} disabled={busy} onClick={() => act(() => admin.delete(`/media/${media.id}/crop`), "Original photograph restored.")}>
              Undo crop
            </Button>
          )}
          <Button variant="line" icon={Replace} disabled={busy} onClick={() => file.current?.click()}>
            {progress === null ? "Replace" : progress >= 1 ? "Saving…" : `Uploading ${Math.round(progress * 100)}%`}
          </Button>
          <input
            ref={file}
            type="file"
            accept={ACCEPT}
            aria-label="Choose a replacement"
            className="hidden"
            onChange={(e) => {
              const picked = e.target.files?.[0];
              e.target.value = "";
              if (picked) void replace(picked);
            }}
          />
        </div>
        <BilingualField label="Description" hint="Shown under the photograph in the gallery, and read aloud to guests who cannot see it." value={alt} onChange={setAlt} maxLength={200} rows={2} />
        <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value as MediaCategory)}>
          {categories.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 border-t border-gold/40 pt-4 text-[0.9375rem]">
          <dt className="text-ink/65">File</dt>
          <dd className="[overflow-wrap:anywhere]">{media.filename}</dd>
          <dt className="text-ink/65">Size</dt>
          <dd>
            {media.width} × {media.height}, {fileSize(media.size)}
          </dd>
          <dt className="text-ink/65">Used in</dt>
          <dd>{media.usages.join(", ") || "Nowhere yet"}</dd>
        </dl>
        <p className="text-sm text-ink/70">Changes to a photograph reach the website at once, without publishing.</p>
        <div className="mt-auto flex flex-wrap justify-between gap-3 border-t border-gold/40 pt-5">
          <Button variant="quiet" icon={Trash2} disabled={busy} onClick={remove} className="!px-3 !text-[#8a3224]">
            Delete
          </Button>
          <Button onClick={save} busy={busy}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
