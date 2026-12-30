"use client";

import { Monitor, RotateCw, Smartphone, Tablet } from "lucide-react";
import { useState } from "react";
import { PageHeader, IconButton } from "../ui";

const devices = [
  { name: "Phone", icon: Smartphone, width: 390 },
  { name: "Tablet", icon: Tablet, width: 820 },
  { name: "Desktop", icon: Monitor, width: null },
];

export function DraftPreview() {
  const [device, setDevice] = useState(devices[0]);
  const [turn, setTurn] = useState(0);
  return (
    <>
      <PageHeader title="Preview" intro="The website as it would look if you published now. Replies and wishes sent from here are not saved.">
        <div role="group" aria-label="Screen size" className="flex border border-gold/50 bg-white">
          {devices.map((d) => (
            <IconButton key={d.name} label={d.name} icon={d.icon} aria-pressed={device === d} onClick={() => setDevice(d)} className={device === d ? "!bg-gold/25" : ""} />
          ))}
          <IconButton label="Reload the preview" icon={RotateCw} onClick={() => setTurn((n) => n + 1)} />
        </div>
      </PageHeader>
      <div className="flex justify-center border border-gold/35 bg-cream p-3">
        <iframe key={turn} title="Draft of the website" src="/preview" className="h-[calc(100svh-15rem)] min-h-[36rem] w-full bg-ivory shadow-paper" style={{ maxWidth: device.width ?? undefined }} />
      </div>
    </>
  );
}
