"use client";

import { ImagePlus, Pencil, X } from "lucide-react";
import { useCallback, useState } from "react";
import type { Media, MediaCategory } from "../types";
import { Button, Dialog, IconButton } from "../ui";
import { MediaBrowser } from "./MediaBrowser";
import { MediaEditor } from "./MediaEditor";
import { Thumb } from "./Thumb";

/** Chooses one image. */
export function MediaField({ label, hint, value: chosen, onChange, uploadTo, shape = "aspect-[4/3]" }: { label: string; hint?: string; value: Media | null; onChange: (media: Media | null) => void; uploadTo: MediaCategory; shape?: string }) {
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState(false);
  // Edits to the photograph itself are already saved, so they must not mark the form as changed.
  const [edited, setEdited] = useState<Media | null>(null);
  const value = edited && edited.id === chosen?.id ? edited : chosen;
  const pick = useCallback(
    (media: Media) => {
      onChange(media);
      setPicking(false);
    },
    [onChange],
  );
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-[0.9375rem] text-ink/85">{label}</p>
      <div className={`relative overflow-hidden border border-gold-dark/40 bg-ivory ${shape}`}>
        {value ? (
          <Thumb media={value} sizes="400px" />
        ) : (
          <button type="button" onClick={() => setPicking(true)} className="grid size-full place-items-center text-bronze transition-colors hover:bg-gold/15">
            <span className="flex flex-col items-center gap-2">
              <ImagePlus className="size-7" strokeWidth={1.1} aria-hidden="true" />
              Choose a photograph
            </span>
          </button>
        )}
      </div>
      {value && (
        <div className="mt-1.5 flex items-center">
          <Button variant="quiet" className="!px-3" onClick={() => setPicking(true)}>
            Change
          </Button>
          <IconButton label={`Edit photograph: ${label}`} icon={Pencil} onClick={() => setEditing(true)} />
          <IconButton label={`Remove photograph: ${label}`} icon={X} onClick={() => onChange(null)} />
        </div>
      )}
      {hint && <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{hint}</p>}
      <Dialog open={picking} onClose={() => setPicking(false)} title={label} size="lg">
        <MediaBrowser uploadTo={uploadTo} selected={value ? [value.id] : []} onSelect={pick} />
      </Dialog>
      {editing && value && <MediaEditor id={value.id} onClose={() => setEditing(false)} onChanged={setEdited} onDeleted={() => onChange(null)} />}
    </div>
  );
}

/** Chooses any number of images, then hands them all over. */
export function MediaMultiPicker({ open, title, uploadTo, action, onClose, onPick }: { open: boolean; title: string; uploadTo: MediaCategory; action: string; onClose: () => void; onPick: (media: Media[]) => void }) {
  return (
    <Dialog open={open} onClose={onClose} title={title} size="lg">
      <MultiPicker uploadTo={uploadTo} action={action} onPick={onPick} />
    </Dialog>
  );
}

function MultiPicker({ uploadTo, action, onPick }: { uploadTo: MediaCategory; action: string; onPick: (media: Media[]) => void }) {
  const [chosen, setChosen] = useState<Media[]>([]);
  const toggle = useCallback((media: Media) => setChosen((list) => (list.some((m) => m.id === media.id) ? list.filter((m) => m.id !== media.id) : [...list, media])), []);
  return (
    <>
      <MediaBrowser uploadTo={uploadTo} selected={chosen.map((m) => m.id)} onSelect={toggle} />
      <div className="sticky -bottom-7 -mx-5 -mb-7 mt-6 flex items-center justify-between gap-4 border-t border-gold/40 bg-ivory px-5 py-4 sm:-mx-7 sm:px-7">
        <p role="status">{chosen.length} chosen</p>
        <Button disabled={!chosen.length} onClick={() => onPick(chosen)}>
          {action}
        </Button>
      </div>
    </>
  );
}
