"use client";

import { Download } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { Divider, Frame } from "@/components/ornaments/Ornaments";
import { Button, LinkButton } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Field } from "@/components/ui/Field";

export function LinkMaker() {
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => setOrigin(location.origin), []);

  const guest = name.trim();
  const url = guest ? `${origin}/?to=${encodeURIComponent(guest)}` : `${origin}/`;

  const download = () => {
    if (!canvas.current) return;
    const link = document.createElement("a");
    link.href = canvas.current.toDataURL("image/png");
    link.download = `invitation-${guest || "general"}.png`;
    link.click();
  };

  return (
    <main className="paper grid min-h-svh place-items-center px-4 py-12">
      <div className="relative w-full max-w-xl bg-white shadow-paper">
        <Frame className="inset-3 sm:inset-4" />
        <div className="relative flex flex-col items-center px-9 py-20 sm:px-20">
          <h1 className="text-center text-4xl leading-tight sm:text-5xl">Personal invitations</h1>
          <Divider className="my-6" />
          <p className="text-center text-base text-ink/85">
            Type a guest’s name to make a link and QR code that greets them. Print the code on a card, or send the link.
          </p>
          <div className="mt-8 w-full">
            <Field id="link-name" label="Guest’s name">
              <input id="link-name" className="field" maxLength={80} placeholder="Mr. & Mrs. Sok" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
          </div>
          {origin && <QRCodeCanvas ref={canvas} value={url} size={960} marginSize={3} level="M" fgColor="#33291F" title="QR code for this invitation" style={{ width: 200, height: 200 }} className="mt-8 border border-gold" />}
          <p className="mt-5 text-center text-base [overflow-wrap:anywhere]">{url}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Button onClick={download}>
              <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
              Save QR code
            </Button>
            <LinkButton href={url} target="_blank">Preview</LinkButton>
          </div>
          <CopyButton className="mt-3" value={url} label="Copy link" />
        </div>
      </div>
    </main>
  );
}
