"use client";

import { Plus, Trash2 } from "lucide-react";
import { admin } from "../api";
import { Collection } from "../Collection";
import { useForm, useResource } from "../hooks";
import { MediaField } from "../media/MediaPicker";
import type { GiftRow, WeddingData } from "../types";
import { BilingualField, Button, Card, Failed, IconButton, Loading, PageHeader, SaveBar, Select, TextField } from "../ui";

const zones = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["Asia/Phnom_Penh"];

export function WeddingInformation() {
  const { data, error, reload } = useResource<{ data: WeddingData }>("/wedding");
  return (
    <>
      <PageHeader title="Wedding Information" intro="The date, the opening and closing photographs, the dress code and gifts. Venues and times are in Wedding Schedule." />
      {data ? <Form data={data.data.wedding} /> : error ? <Failed message={error} retry={reload} /> : <Loading />}
      <div className="mt-6">
        <Card title="Gift accounts" hint="Shown in “A note on gifts”. Without any, guests see only the sharing options.">
          <Collection<GiftRow, Omit<GiftRow, "id" | "is_published">>
            path="/gift-accounts"
            noun="account"
            empty="No gift accounts"
            name={(row) => `${row.bank} ${row.currency}`}
            summary={(row) => (
              <>
                <p className="font-display text-lg leading-snug">{row.number}</p>
                <p className="text-sm text-ink/70">
                  {row.bank}, {row.currency}, {row.holder}
                </p>
              </>
            )}
            draft={(row) => ({ bank: row?.bank ?? "", holder: row?.holder ?? "", number: row?.number ?? "", currency: row?.currency ?? "USD" })}
            form={({ values, set, error }) => (
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Bank" value={values.bank} error={error("bank")} maxLength={80} onChange={(e) => set({ bank: e.target.value })} />
                <TextField label="Currency" value={values.currency} error={error("currency")} maxLength={10} onChange={(e) => set({ currency: e.target.value })} />
                <TextField label="Account name" value={values.holder} error={error("holder")} maxLength={120} onChange={(e) => set({ holder: e.target.value })} />
                <TextField label="Account number" value={values.number} error={error("number")} maxLength={60} inputMode="numeric" onChange={(e) => set({ number: e.target.value })} />
              </div>
            )}
          />
        </Card>
      </div>
    </>
  );
}

function Form({ data }: { data: WeddingData["wedding"] }) {
  const { values, set, error, saving, dirty, submit } = useForm({
    ...data,
    dress_code: { title: data.dress_code?.title ?? null, note: data.dress_code?.note ?? null, swatches: data.dress_code?.swatches ?? [] },
  });
  const { dress_code: dress } = values;
  const setDress = (change: Partial<typeof dress>) => set({ dress_code: { ...dress, ...change } });
  const setSwatch = (index: number, change: Partial<(typeof dress.swatches)[number]>) => setDress({ swatches: dress.swatches.map((s, i) => (i === index ? { ...s, ...change } : s)) });

  const save = () =>
    submit(() => {
      const { hero, closing, share, ...rest } = values;
      return admin.patch("/wedding", { wedding: { ...rest, hero_media_id: hero?.id ?? null, closing_media_id: closing?.id ?? null, share_media_id: share?.id ?? null } });
    }, "Saved to the draft.");

  return (
    <>
      <Card title="Date" hint="The countdown runs to this moment.">
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField label="Wedding date and time" type="datetime-local" value={values.date ?? ""} error={error("wedding.date")} onChange={(e) => set({ date: e.target.value || null })} />
          <Select label="Time zone of the venue" value={values.timezone} error={error("wedding.timezone")} onChange={(e) => set({ timezone: e.target.value })}>
            {zones.map((zone) => (
              <option key={zone}>{zone}</option>
            ))}
          </Select>
          <TextField label="Reply by" type="date" value={values.reply_by ?? ""} error={error("wedding.reply_by")} onChange={(e) => set({ reply_by: e.target.value || null })} />
        </div>
      </Card>
      <Card title="Key photographs">
        <div className="grid gap-6 sm:grid-cols-3">
          <MediaField label="Opening photograph" value={values.hero} uploadTo="hero" onChange={(hero) => set({ hero })} />
          <MediaField label="Closing photograph" value={values.closing} uploadTo="hero" onChange={(closing) => set({ closing })} />
          <MediaField label="Link preview" hint="Shown when the invitation is shared in Telegram, Facebook or WhatsApp." value={values.share} uploadTo="couple" onChange={(share) => set({ share })} />
        </div>
      </Card>
      <Card title="Dress code">
        <div className="flex flex-col gap-5">
          <BilingualField label="Dress code" value={dress.title} maxLength={160} errors={(l) => error(`wedding.dress_code.title.${l}`)} onChange={(title) => setDress({ title })} />
          <BilingualField label="Note" rows={3} value={dress.note} maxLength={600} errors={(l) => error(`wedding.dress_code.note.${l}`)} onChange={(note) => setDress({ note })} />
          <div>
            <p className="mb-2 text-[0.9375rem] text-ink/85">Suggested colours</p>
            <ul className="flex flex-col gap-4">
              {dress.swatches.map((swatch, i) => (
                <li key={i} className="flex items-end gap-3">
                  <input type="color" aria-label={`Colour ${i + 1}`} value={swatch.hex} onChange={(e) => setSwatch(i, { hex: e.target.value.toUpperCase() })} className="h-11 w-14 shrink-0 border border-gold-dark/40 bg-white p-1" />
                  <div className="flex-1">
                    <BilingualField label="Name" value={swatch.name} maxLength={40} onChange={(name) => setSwatch(i, { name })} />
                  </div>
                  <IconButton label={`Remove colour ${i + 1}`} icon={Trash2} onClick={() => setDress({ swatches: dress.swatches.filter((_, n) => n !== i) })} />
                </li>
              ))}
            </ul>
            {dress.swatches.length < 8 && (
              <Button variant="quiet" icon={Plus} className="mt-3 !px-3" onClick={() => setDress({ swatches: [...dress.swatches, { hex: "#C6A45C", name: null }] })}>
                Add a colour
              </Button>
            )}
          </div>
        </div>
      </Card>
      <Card title="Additional information" hint="Parking, children, hotels: anything guests should know. Shown beside the dress code.">
        <BilingualField label="Good to know" rows={5} value={values.additional_info} maxLength={2000} errors={(l) => error(`wedding.additional_info.${l}`)} onChange={(additional_info) => set({ additional_info })} />
      </Card>
      <SaveBar dirty={dirty} saving={saving} onSave={save} />
    </>
  );
}
