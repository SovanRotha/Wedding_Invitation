"use client";

import { allTexts } from "@/i18n/ui";
import { admin } from "./api";
import { useForm, useResource } from "./hooks";
import type { DraftText } from "./types";
import { BilingualField, Button, Card, Failed, Loading } from "./ui";

export type Overrides = Record<string, { en: string | null; km: string | null }>;
export const originals = new Map(allTexts.map(({ key, original }) => [key, original]));

/** Stores only what differs, so an untouched text keeps following the original. */
export const overrideOf = (key: string, value: DraftText) => {
  const original = originals.get(key)!;
  const changed = (language: "en" | "km") => (value?.[language]?.trim() && value[language] !== original[language] ? value[language] : null);
  return { key, en: changed("en"), km: changed("km") };
};
export const wordingOf = (key: string, overrides: Overrides) => {
  const original = originals.get(key)!;
  return { en: overrides[key]?.en || original.en, km: overrides[key]?.km || original.km };
};

/** Edits a section's heading and introduction next to its content. */
export function SectionCopy({ title = "Heading and introduction", texts }: { title?: string; texts: { key: string; label: string; rows?: number }[] }) {
  const { data, error, reload } = useResource<{ data: Overrides }>("/translations");
  return (
    <Card title={title}>
      {data ? <CopyForm overrides={data.data} texts={texts} /> : error ? <Failed message={error} retry={reload} /> : <Loading rows={2} />}
    </Card>
  );
}

function CopyForm({ overrides, texts }: { overrides: Overrides; texts: { key: string; label: string; rows?: number }[] }) {
  const { values, set, saving, dirty, submit } = useForm<Record<string, { en: string; km: string }>>(Object.fromEntries(texts.map(({ key }) => [key, wordingOf(key, overrides)])));
  const save = () => submit(() => admin.patch("/translations", { texts: Object.entries(values).map(([key, value]) => overrideOf(key, value)) }), "Saved to the draft.");
  return (
    <div className="flex flex-col gap-5">
      {texts.map(({ key, label, rows }) => (
        <BilingualField key={key} label={label} rows={rows} maxLength={1000} value={values[key]} onChange={(value) => set({ [key]: value })} />
      ))}
      <div className="flex justify-end">
        <Button variant="line" onClick={save} busy={saving} disabled={!dirty}>
          Save draft
        </Button>
      </div>
    </div>
  );
}
