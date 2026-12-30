"use client";

import { RotateCcw } from "lucide-react";
import type { CSSProperties } from "react";
import { Divider, OrnamentContext } from "@/components/ornaments/Ornaments";
import type { Appearance, SectionKey } from "@/lib/types";
import { fontFamilies } from "@/site/theme";
import { templateOf } from "@/site/templates";
import { admin, messageOf } from "../api";
import { SortableList } from "../Collection";
import { useConfirm, useToast } from "../feedback";
import { plain } from "../format";
import { useForm, useResource } from "../hooks";
import { MediaField } from "../media/MediaPicker";
import { TemplatePicker, type Preset } from "../TemplatePicker";
import type { AppearanceRow, Media, SectionRow, WeddingData } from "../types";
import { Button, Card, Failed, Loading, PageHeader, SaveBar, Select, Toggle } from "../ui";

const colorNames: Record<keyof Appearance["colors"], [name: string, use: string]> = {
  gold: ["Gold", "Primary: buttons, frames, ornaments"],
  goldDark: ["Dark gold", "Primary: fine lines, focus"],
  bronze: ["Bronze", "Primary: names and headings"],
  ivory: ["Ivory", "Secondary: page background"],
  cream: ["Cream", "Secondary: alternate sections"],
  ink: ["Ink", "Secondary: body text"],
};
const fontNames: Record<keyof Appearance["fonts"], string> = { script: "Names", caps: "Section headings", display: "Titles and dates", body: "Body text" };
const decorNames: Record<keyof Appearance["decor"], string> = { flowers: "Flower sprays", petals: "Falling petals", pearls: "Pearls", frames: "Gold frames" };
const sectionNames: Record<SectionKey, string> = {
  greeting: "Greeting and families", song: "Our song", story: "Love story", countdown: "Countdown", details: "The wedding day", gallery: "Photo gallery",
  location: "Location", rsvp: "RSVP", guestbook: "Guestbook", gift: "Gifts and sharing", closing: "Closing",
};

export function WebsiteAppearance() {
  const { data, error, reload } = useResource<{ data: AppearanceRow; templates: Record<string, Preset>; fonts: Record<keyof Appearance["fonts"], string[]> }>("/appearance");
  return (
    <>
      <PageHeader title="Website Appearance" intro="Choose a template, then adjust it if you like. Preview the draft before publishing." />
      {data ? <Form key={JSON.stringify(data.data)} row={data.data} templates={data.templates} fonts={data.fonts} /> : error ? <Failed message={error} retry={reload} /> : <Loading />}
      <div className="mt-6">
        <Sections />
      </div>
    </>
  );
}

/** Contrast ratio of two hex colours, by the WCAG formula. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function Form({ row, templates, fonts }: { row: AppearanceRow; templates: Record<string, Preset>; fonts: Record<keyof Appearance["fonts"], string[]> }) {
  const confirm = useConfirm();
  const { values, set, saving, dirty, submit } = useForm({ template: row.template ?? "royal", colors: row.colors, fonts: row.fonts, decor: row.decor, motion: row.motion, opening: row.opening, background: (row.background ?? null) as Media | null });
  const save = () =>
    submit(() => {
      const { background, ...rest } = values;
      return admin.put("/appearance", { ...rest, background_media_id: background?.id ?? null });
    }, "Saved to the draft.");
  const wedding = useResource<{ data: WeddingData }>("/wedding").data?.data;
  const names: [string, string] = [plain(wedding?.people.groom?.name) || "Groom", plain(wedding?.people.bride?.name) || "Bride"];
  const preset = templates[values.template];
  const adjusted = values.background !== null || (["colors", "fonts", "decor"] as const).some((part) => Object.entries(preset[part]).some(([key, v]) => (values[part] as Record<string, unknown>)[key] !== v));
  /** Fills in a template's own look. Asks first when that would undo adjustments. */
  const apply = async (key: string) => {
    const { name } = templateOf(key);
    const yes = !adjusted || (await confirm({ title: `Use ${name} as designed?`, body: "Your own colours, typography, ornaments and background image will be replaced by the template’s. Nothing changes for guests until you save and publish.", action: `Use ${name}` }));
    if (yes) set({ template: key, ...templates[key], background: null });
  };

  const faint = [
    contrast(values.colors.ink, values.colors.ivory) < 7 && "Body text may be hard to read. Try a darker ink or a lighter ivory.",
    contrast(values.colors.bronze, values.colors.cream) < 4.5 && "Headings may be hard to read. Try a darker bronze or a lighter cream.",
    contrast(values.colors.ink, values.colors.gold) < 4.5 && "Button labels may be hard to read. Try a lighter gold.",
  ].filter(Boolean);

  return (
    <>
      <Card title="Template" hint="Each one has its own envelope, curtain colour, backdrop, flowers, ornaments and opening layout. Your words and photographs stay the same.">
        <TemplatePicker presets={templates} value={values.template} names={names} onChoose={apply} />
      </Card>
      <div className="grid gap-x-6 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <Card title="Colours">
            <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
              {(Object.keys(colorNames) as (keyof Appearance["colors"])[]).map((key) => (
                <label key={key} className="flex cursor-pointer items-center gap-3.5">
                  <input type="color" value={values.colors[key]} onChange={(e) => set({ colors: { ...values.colors, [key]: e.target.value.toUpperCase() } })} className="h-12 w-14 shrink-0 cursor-pointer border border-gold-dark/40 bg-white p-1" />
                  <span className="leading-snug">
                    {colorNames[key][0]} <span className="text-sm tabular-nums text-ink/65">{values.colors[key]}</span>
                    <span className="block text-sm text-ink/65">{colorNames[key][1]}</span>
                  </span>
                </label>
              ))}
            </div>
            {faint.length > 0 && (
              <ul role="status" className="mt-5 border-t border-gold/40 pt-4 text-[0.9375rem] text-[#8a3224]">
                {faint.map((note) => <li key={note as string}>{note}</li>)}
              </ul>
            )}
          </Card>
          <Card title="Typography" hint="Khmer text always uses Noto Serif Khmer and Moul, which these faces do not include.">
            <div className="grid gap-5 sm:grid-cols-2">
              {(Object.keys(fontNames) as (keyof Appearance["fonts"])[]).map((key) => (
                <Select key={key} label={fontNames[key]} value={values.fonts[key]} onChange={(e) => set({ fonts: { ...values.fonts, [key]: e.target.value } })}>
                  {fonts[key].map((font) => (
                    <option key={font} value={font}>{fontFamilies[font].name}</option>
                  ))}
                </Select>
              ))}
            </div>
          </Card>
        </div>
        <Sample values={values} names={names} />
      </div>
      <Card title="Background and ornaments">
        <div className="grid gap-8 md:grid-cols-2">
          <MediaField label="Background image" hint="Behind the envelope, the countdown and the RSVP. Left empty, the template’s own is used. Soft, light images work best." value={values.background} uploadTo="decoration" onChange={(background) => set({ background })} />
          <div className="flex flex-col gap-2">
            {(Object.keys(decorNames) as (keyof Appearance["decor"])[]).map((key) => (
              <Toggle key={key} label={decorNames[key]} checked={values.decor[key]} onChange={(on) => set({ decor: { ...values.decor, [key]: on } })} />
            ))}
          </div>
        </div>
      </Card>
      <Card title="Opening and animation">
        <div className="flex flex-col gap-4">
          <Select label="Opening" hint="With no opening, guests arrive straight at the invitation, and music waits for them to press play." value={values.opening} onChange={(e) => set({ opening: e.target.value as Appearance["opening"] })}>
            <option value="curtain">Silk curtains that draw apart</option>
            <option value="envelope">Sealed envelope</option>
            <option value="none">No opening</option>
          </Select>
          <Toggle label="Full motion" hint="Off, sections fade in without moving. Guests who ask their phone for less motion always get this." checked={values.motion === "full"} onChange={(on) => set({ motion: on ? "full" : "reduced" })} />
        </div>
      </Card>
      <SaveBar dirty={dirty} saving={saving} onSave={save}>
        <Button variant="quiet" icon={RotateCcw} disabled={!adjusted} onClick={() => apply(values.template)} className="!px-3">
          Undo adjustments
        </Button>
      </SaveBar>
    </>
  );
}

/** A small piece of the invitation in the chosen colours and faces. */
function Sample({ values, names }: { values: Pick<AppearanceRow, "template" | "colors" | "fonts">; names: [string, string] }) {
  const font = (key: keyof Appearance["fonts"]): CSSProperties => ({ fontFamily: `var(${fontFamilies[values.fonts[key]].variable}), var(--font-khmer), serif` });
  const { colors } = values;
  return (
    <section aria-label="Sample" className="mb-6 self-start border border-gold/35 lg:sticky lg:top-24" style={{ background: colors.ivory, color: colors.ink }}>
      <div className="flex flex-col items-center px-6 py-12 text-center">
        <p className="text-5xl leading-tight" style={{ ...font("script"), color: colors.bronze }}>
          {names[0]} &amp; {names[1]}
        </p>
        <span style={{ color: colors.gold }}>
          <OrnamentContext value={templateOf(values.template).ornament}>
            <Divider className="mt-4 !text-inherit" />
          </OrnamentContext>
        </span>
        <p className="mt-6 text-xl uppercase tracking-[0.04em]" style={{ ...font("caps"), color: colors.bronze }}>Our love story</p>
        <p className="mt-3 text-2xl" style={font("display")}>A Saturday in December</p>
        <p className="mt-3 max-w-xs" style={font("body")}>With joyful hearts, we invite you to share the day.</p>
        <span className="mt-6 px-6 py-3 text-sm uppercase tracking-[0.1em]" style={{ ...font("caps"), background: colors.gold }}>Send reply</span>
      </div>
      <p className="px-6 py-4 text-center text-[0.9375rem]" style={{ ...font("body"), background: colors.cream }}>An alternate section</p>
    </section>
  );
}

function Sections() {
  const toast = useToast();
  const { data, error, reload, setData } = useResource<{ data: SectionRow[] }>("/sections");
  const show = (rows: SectionRow[]) => setData((d) => ({ ...d, data: rows }));
  const save = async (rows: SectionRow[]) => {
    try {
      await admin.put("/sections", { sections: rows });
    } catch (e) {
      toast(messageOf(e), "error");
      void reload();
    }
  };
  const rows = data?.data ?? [];
  const closing = rows.find((r) => r.key === "closing");
  const movable = rows.filter((r) => r.key !== "closing");
  const toggle = (key: SectionKey, is_visible: boolean) => {
    const next = rows.map((r) => (r.key === key ? { ...r, is_visible } : r));
    show(next);
    void save(next);
  };
  const line = (row: SectionRow) => (
    <div className="flex items-center justify-between gap-4">
      <span className={row.is_visible ? "" : "opacity-55"}>{sectionNames[row.key]}</span>
      <Toggle hideLabel label={`Show ${sectionNames[row.key]}`} checked={row.is_visible} onChange={(on) => toggle(row.key, on)} />
    </div>
  );
  return (
    <Card title="Sections" hint="Drag to reorder, and switch off what you do not need. Saved to the draft as you go. The names always open the page, and the closing always ends it.">
      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : (
        <>
          <SortableList items={movable} idOf={(r) => r.key} nameOf={(r) => sectionNames[r.key]} onChange={(next) => show(closing ? [...next, closing] : next)} onDrop={(next) => save(closing ? [...next, closing] : next)}>
            {line}
          </SortableList>
          {closing && <div className="border border-t-0 border-gold/35 bg-white py-2 pl-10 pr-24">{line(closing)}</div>}
        </>
      )}
    </Card>
  );
}
