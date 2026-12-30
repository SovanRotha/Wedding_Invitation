"use client";

import { admin } from "../api";
import { useForm, useResource } from "../hooks";
import { MediaField } from "../media/MediaPicker";
import { SectionCopy } from "../SectionCopy";
import type { PersonRow, WeddingData } from "../types";
import { BilingualField, Card, Failed, Loading, PageHeader, SaveBar, TextField } from "../ui";

const roles = ["groom", "bride"] as const;
const blank: PersonRow = { name: null, initial: "", parents: null, introduction: null, photo: null };

export function CoupleProfile() {
  const { data, error, reload } = useResource<{ data: WeddingData }>("/wedding");
  return (
    <>
      <PageHeader title="Couple Profile" intro="Names, portraits and introductions, as they appear on the card and beneath the greeting." />
      {data ? <Form data={data.data} /> : error ? <Failed message={error} retry={reload} /> : <Loading />}
      <div className="mt-6">
        <SectionCopy title="Greeting" texts={[{ key: "dearAll", label: "Salutation" }, { key: "greeting", label: "Greeting", rows: 5 }]} />
      </div>
    </>
  );
}

function Form({ data }: { data: WeddingData }) {
  const { values, set, error, saving, dirty, submit } = useForm({
    groom: { ...blank, ...data.people.groom },
    bride: { ...blank, ...data.people.bride },
    date: data.wedding.date,
    subtitle: data.wedding.subtitle,
  });

  const save = () =>
    submit(() => {
      const person = ({ name, initial, parents, introduction, photo }: PersonRow) => ({ name, initial, parents, introduction, photo_media_id: photo?.id ?? null });
      return admin.patch("/wedding", {
        wedding: { date: values.date, subtitle: values.subtitle },
        people: { groom: person(values.groom), bride: person(values.bride) },
      });
    }, "Saved to the draft.");

  return (
    <>
      {roles.map((role) => {
        const person = values[role];
        const change = (next: Partial<PersonRow>) => set({ [role]: { ...person, ...next } });
        const at = (field: string) => (language: string) => error(`people.${role}.${field}.${language}`);
        return (
          <Card key={role} title={role === "groom" ? "The groom" : "The bride"}>
            <div className="grid gap-7 md:grid-cols-[13rem_1fr]">
              <div className="max-w-52">
                <MediaField label="Portrait" hint="Optional. Shown above the name." shape="aspect-[4/5]" value={person.photo} uploadTo={role} onChange={(photo) => change({ photo })} />
              </div>
              <div className="flex flex-col gap-5">
                <BilingualField label="Name" value={person.name} maxLength={80} errors={at("name")} onChange={(name) => change({ name })} />
                <TextField label="Initial" hint="For the monogram in the menu bar." className="!w-24" maxLength={4} value={person.initial} error={error(`people.${role}.initial`)} onChange={(e) => change({ initial: e.target.value })} />
                <BilingualField label="Parents" rows={2} value={person.parents} maxLength={300} errors={at("parents")} onChange={(parents) => change({ parents })} />
                <BilingualField label="Introduction" rows={3} value={person.introduction} maxLength={800} errors={at("introduction")} onChange={(introduction) => change({ introduction })} />
              </div>
            </div>
          </Card>
        );
      })}
      <Card title="Together">
        <div className="flex flex-col gap-5">
          <TextField label="Wedding date and time" type="datetime-local" className="sm:!w-72" value={values.date ?? ""} error={error("wedding.date")} onChange={(e) => set({ date: e.target.value || null })} />
          <BilingualField label="Subtitle" hint="Under your names on the first screen. Left empty, it reads “Are getting married”." value={values.subtitle} maxLength={160} errors={(l) => error(`wedding.subtitle.${l}`)} onChange={(subtitle) => set({ subtitle })} />
        </div>
      </Card>
      <SaveBar dirty={dirty} saving={saving} onSave={save} />
    </>
  );
}
