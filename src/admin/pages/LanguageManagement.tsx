"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { allTexts } from "@/i18n/ui";
import type { Locale } from "@/lib/types";
import { admin } from "../api";
import { useForm, useResource } from "../hooks";
import { LiveSwitches } from "../LiveSwitches";
import { originals, overrideOf, wordingOf, type Overrides } from "../SectionCopy";
import { BilingualField, Empty, Failed, Filter, IconButton, Loading, PageHeader, SaveBar, SearchField, Select, Toggle } from "../ui";

const names: Record<Locale, string> = { en: "English", km: "Khmer (ខ្មែរ)" };
const locales: Locale[] = ["en", "km"];

export function LanguageManagement() {
  const { data, error, reload } = useResource<{ data: Overrides }>("/translations");
  return (
    <>
      <PageHeader title="Language Management" intro="Which languages guests can choose, and the wording of every heading, label and message." />
      <LiveSwitches title="Languages" hint="These take effect at once.">
        {(settings, change) => (
          <div className="grid items-start gap-5 sm:grid-cols-2">
            <div>
              {locales.map((locale) => {
                const on = settings.languages.includes(locale);
                return (
                  <Toggle
                    key={locale}
                    label={names[locale]}
                    checked={on}
                    // One language must stay on.
                    disabled={on && settings.languages.length === 1}
                    onChange={(next) => {
                      const languages = locales.filter((l) => (l === locale ? next : settings.languages.includes(l)));
                      void change({ languages, default_language: languages.includes(settings.default_language) ? settings.default_language : languages[0] });
                    }}
                  />
                );
              })}
            </div>
            <Select label="Guests first see" value={settings.default_language} onChange={(e) => change({ default_language: e.target.value as Locale })}>
              {settings.languages.map((locale) => (
                <option key={locale} value={locale}>{names[locale]}</option>
              ))}
            </Select>
          </div>
        )}
      </LiveSwitches>
      {data ? <Texts overrides={data.data} /> : error ? <Failed message={error} retry={reload} /> : <Loading />}
    </>
  );
}

function Texts({ overrides }: { overrides: Overrides }) {
  const [saved, setSaved] = useState(overrides);
  const { values, set, saving, dirty, submit } = useForm<Record<string, { en: string; km: string }>>({});
  const [search, setSearch] = useState("");
  const [show, setShow] = useState("all");

  const wording = (key: string) => values[key] ?? wordingOf(key, saved);
  const isChanged = (key: string) => {
    const { en, km } = overrideOf(key, wording(key));
    return Boolean(en || km);
  };
  const term = search.trim().toLowerCase();
  const rows = allTexts.filter(({ key }) => {
    const { en, km } = wording(key);
    return (!term || `${en} ${km}`.toLowerCase().includes(term)) && (show === "all" || isChanged(key));
  });

  const save = () =>
    submit(async () => {
      const texts = Object.entries(values).map(([key, value]) => overrideOf(key, value));
      setSaved((await admin.patch<{ data: Overrides }>("/translations", { texts })).data);
    }, "Saved to the draft.");

  return (
    <>
      <div className="mb-5 flex flex-wrap gap-3">
        <SearchField label="Search the wording" value={search} onChange={setSearch} />
        <Filter label="Show" value={show} onChange={setShow} options={[["all", "All texts"], ["changed", "Reworded only"]]} />
      </div>
      <p className="mb-4 text-[0.9375rem] text-ink/70">Words in {"{braces}"} are filled in by the website. Keep them as they are. Emptying a field brings back the original.</p>
      {rows.length === 0 ? (
        <Empty title={term ? "No texts match" : "Nothing has been reworded"} />
      ) : (
        <ul className="border border-gold/35 bg-white">
          {rows.map(({ key, original }) => {
            const missing = (original.en.match(/\{\w+\}/g) ?? []).filter((word) => locales.some((l) => wording(key)[l] && !wording(key)[l].includes(word)));
            return (
              <li key={key} className="flex items-start gap-2 border-b border-gold/25 px-4 py-5 last:border-b-0 sm:px-6">
                <div className="min-w-0 flex-1">
                  <BilingualField label={label(key)} rows={original.en.length > 60 ? 3 : undefined} maxLength={1000} value={wording(key)} placeholder={original} onChange={(value) => set({ [key]: value })} />
                  {missing.length > 0 && <p role="status" className="mt-1.5 text-sm text-[#8a3224]">Please keep {missing.join(" and ")} in both languages.</p>}
                </div>
                <IconButton label="Restore the original wording" icon={RotateCcw} disabled={!isChanged(key)} onClick={() => set({ [key]: originals.get(key)! })} className="mt-6" />
              </li>
            );
          })}
        </ul>
      )}
      <SaveBar dirty={dirty} saving={saving} onSave={save} />
    </>
  );
}

/** "form.nameError" reads as "Form: name error". */
const label = (key: string) => {
  const words = key.split(".").map((part) => part.replace(/([A-Z])/g, " $1").toLowerCase());
  const text = words.join(": ");
  return text[0].toUpperCase() + text.slice(1);
};
