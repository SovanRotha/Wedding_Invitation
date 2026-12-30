"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Crop } from "../types";
import { Button } from "../ui";

const ratios: [label: string, ratio: number | null][] = [
  ["Free", null],
  ["Portrait 4:5", 4 / 5],
  ["Portrait 2:3", 2 / 3],
  ["Square", 1],
  ["Landscape 3:2", 3 / 2],
  ["Wide 16:9", 16 / 9],
];
const handles = [
  { name: "top left", x: 0, y: 0, cursor: "nwse-resize" },
  { name: "top right", x: 1, y: 0, cursor: "nesw-resize" },
  { name: "bottom left", x: 0, y: 1, cursor: "nesw-resize" },
  { name: "bottom right", x: 1, y: 1, cursor: "nwse-resize" },
] as const;
type Handle = (typeof handles)[number];

const MIN = 0.05;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

interface CropperProps {
  src: string;
  initial: Crop | null;
  busy: boolean;
  onApply: (crop: Crop) => void;
  onCancel: () => void;
}

/** Drag the frame or its corners; arrow keys work on both. Values are fractions of the image. */
export function Cropper({ src, initial, busy, onApply, onCancel }: CropperProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [crop, setCrop] = useState<Crop>(initial ?? { x: 0, y: 0, width: 1, height: 1 });
  const [ratio, setRatio] = useState<number | null>(null);
  /** The image's own width divided by its height. */
  const [shape, setShape] = useState(1);

  const choose = (next: number | null) => {
    setRatio(next);
    if (!next) return;
    // The largest frame of this shape, centred where the last one was.
    const relative = next / shape;
    const width = Math.min(1, relative);
    const height = width / relative;
    const cx = crop.x + crop.width / 2;
    const cy = crop.y + crop.height / 2;
    setCrop({ width, height, x: clamp(cx - width / 2, 0, 1 - width), y: clamp(cy - height / 2, 0, 1 - height) });
  };

  const move = (from: Crop, dx: number, dy: number) => setCrop({ ...from, x: clamp(from.x + dx, 0, 1 - from.width), y: clamp(from.y + dy, 0, 1 - from.height) });

  const resize = (from: Crop, handle: Handle, dx: number, dy: number) => {
    // The opposite corner stays where it is.
    const ax = handle.x ? from.x : from.x + from.width;
    const ay = handle.y ? from.y : from.y + from.height;
    const roomX = handle.x ? 1 - ax : ax;
    const roomY = handle.y ? 1 - ay : ay;
    let width = clamp(from.width + (handle.x ? dx : -dx), MIN, roomX);
    let height = clamp(from.height + (handle.y ? dy : -dy), MIN, roomY);
    if (ratio) {
      const relative = ratio / shape;
      width = Math.min(Math.max(width, height * relative), roomX, roomY * relative);
      height = width / relative;
    }
    setCrop({ width, height, x: handle.x ? ax : ax - width, y: handle.y ? ay : ay - height });
  };

  const drag = (event: PointerEvent, handle?: Handle) => {
    event.preventDefault();
    event.stopPropagation();
    const box = stage.current!.getBoundingClientRect();
    const target = event.currentTarget as HTMLElement;
    const from = crop;
    const start = { x: event.clientX, y: event.clientY };
    target.setPointerCapture(event.pointerId);
    target.onpointermove = (e) => {
      const dx = (e.clientX - start.x) / box.width;
      const dy = (e.clientY - start.y) / box.height;
      if (handle) resize(from, handle, dx, dy);
      else move(from, dx, dy);
    };
    target.onpointerup = target.onpointercancel = () => {
      target.onpointermove = null;
    };
  };

  const keys = (event: KeyboardEvent, handle?: Handle) => {
    const step = event.shiftKey ? 0.05 : 0.01;
    const [dx, dy] = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[event.key] ?? [0, 0];
    if (!dx && !dy) return;
    event.preventDefault();
    event.stopPropagation();
    if (handle) resize(crop, handle, dx, dy);
    else move(crop, dx, dy);
  };

  const percent = (n: number) => `${n * 100}%`;
  return (
    <div>
      <div role="group" aria-label="Shape" className="mb-4 flex flex-wrap gap-2">
        {ratios.map(([label, value]) => (
          <button key={label} type="button" aria-pressed={ratio === value} onClick={() => choose(value)} className={`min-h-11 border px-3.5 text-[0.9375rem] transition-colors ${ratio === value ? "border-gold-dark bg-gold/25" : "border-gold/50 bg-white hover:border-gold-dark"}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="grid place-items-center bg-ink/90 p-4">
        <div ref={stage} className="relative touch-none select-none overflow-hidden">
          <img src={src} alt="" draggable={false} onLoad={(e) => setShape(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight)} className="block max-h-[58vh] max-w-full" />
          <div
            role="application"
            tabIndex={0}
            aria-label="Crop frame. Arrow keys move it."
            onPointerDown={(e) => drag(e)}
            onKeyDown={(e) => keys(e)}
            className="absolute cursor-move border border-white shadow-[0_0_0_200vmax_rgb(51_41_31/.62)]"
            style={{ left: percent(crop.x), top: percent(crop.y), width: percent(crop.width), height: percent(crop.height) }}
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/3 right-1/3 border-x border-white/35" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-1/3 top-1/3 border-y border-white/35" />
            {handles.map((handle) => (
              <span
                key={handle.name}
                role="application"
                tabIndex={0}
                aria-label={`Resize from the ${handle.name}`}
                onPointerDown={(e) => drag(e, handle)}
                onKeyDown={(e) => keys(e, handle)}
                className="absolute size-9 after:absolute after:size-4 after:border-2 after:border-white after:bg-gold-dark"
                style={{ left: handle.x ? undefined : 0, right: handle.x ? 0 : undefined, top: handle.y ? undefined : 0, bottom: handle.y ? 0 : undefined, cursor: handle.cursor, display: "grid", placeItems: `${handle.y ? "end" : "start"} ${handle.x ? "end" : "start"}` }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="line" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onApply(crop)} busy={busy}>
          Apply crop
        </Button>
      </div>
    </div>
  );
}
