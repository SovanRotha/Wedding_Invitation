"use client";

import { ArrowLeft, ArrowRight, Plus, X } from "lucide-react";
import { useState } from "react";
import { Collection } from "../Collection";
import { plain, wallTime } from "../format";
import { useResource } from "../hooks";
import { MediaMultiPicker } from "../media/MediaPicker";
import { Thumb } from "../media/Thumb";
import { SectionCopy } from "../SectionCopy";
import type { DraftText, EventRow, Media, ScheduleRow, VenueRow, WeddingData } from "../types";
import { BilingualField, Button, Card, IconButton, PageHeader, Select, TextField } from "../ui";

type VenueDraft = Pick<VenueRow, "name" | "hall" | "city" | "address" | "map_query" | "maps_url" | "photos">;
type EventDraft = Omit<EventRow, "id" | "is_published">;

export function WeddingSchedule() {
  const { data: wedding } = useResource<{ data: WeddingData }>("/wedding");
  const start = wedding?.data.wedding.date ?? "";

  return (
    <>
      <PageHeader title="Wedding Schedule" intro="Where and when. All times are local to the venue." />
      <Card title="Celebrations" hint="Each has its own page of the folded card, with directions and an “Add to calendar” button.">
        <Collection<EventRow, EventDraft>
          path="/events"
          noun="celebration"
          empty="No celebrations yet"
          name={(row) => plain(row.title)}
          summary={(row) => (
            <>
              <p className="font-display text-lg leading-snug">{plain(row.title)}</p>
              <p className="text-sm text-ink/70">
                {wallTime(row.starts_at)}
                {plain(row.hall) && `, ${plain(row.hall)}`}
              </p>
            </>
          )}
          draft={(row) => ({ title: row?.title ?? null, starts_at: row?.starts_at ?? start, ends_at: row?.ends_at ?? "", venue_id: row?.venue_id ?? null, hall: row?.hall ?? null, note: row?.note ?? null })}
          form={({ values, set, error }) => (
            <>
              <BilingualField label="Title" value={values.title} maxLength={120} errors={(l) => error(`title.${l}`)} onChange={(title) => set({ title })} />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Starts" type="datetime-local" value={values.starts_at} error={error("starts_at")} onChange={(e) => set({ starts_at: e.target.value })} />
                <TextField label="Ends" type="datetime-local" min={values.starts_at} value={values.ends_at} error={error("ends_at")} onChange={(e) => set({ ends_at: e.target.value })} />
              </div>
              <VenueSelect value={values.venue_id} error={error("venue_id")} onChange={(venue_id) => set({ venue_id })} />
              <BilingualField label="Hall or area" value={values.hall} maxLength={160} errors={(l) => error(`hall.${l}`)} onChange={(hall) => set({ hall })} />
              <BilingualField label="Note" rows={3} value={values.note} maxLength={600} errors={(l) => error(`note.${l}`)} onChange={(note) => set({ note })} />
            </>
          )}
        />
      </Card>

      <Card title="Venues" hint="The first venue appears on the invitation card. Each gets a map and its photographs in “Finding us”.">
        <Collection<VenueRow, VenueDraft>
          path="/venues"
          noun="venue"
          empty="No venues yet"
          deleteNote="Celebrations held here will lose their address."
          name={(row) => plain(row.name)}
          summary={(row) => (
            <>
              <p className="font-display text-lg leading-snug">{plain(row.name)}</p>
              <p className="text-sm text-ink/70">{plain(row.address)}</p>
            </>
          )}
          draft={(row) => ({ name: row?.name ?? null, hall: row?.hall ?? null, city: row?.city ?? null, address: row?.address ?? null, map_query: row?.map_query ?? "", maps_url: row?.maps_url ?? "", photos: row?.photos ?? [] })}
          payload={({ photos, ...rest }) => ({ ...rest, photo_ids: photos.map((p) => p.id) })}
          form={({ values, set, error }) => (
            <>
              <BilingualField label="Name" value={values.name} maxLength={160} errors={(l) => error(`name.${l}`)} onChange={(name) => set({ name })} />
              <BilingualField label="Hall or area" value={values.hall} maxLength={160} onChange={(hall) => set({ hall })} />
              <BilingualField label="Address" rows={2} value={values.address} maxLength={400} errors={(l) => error(`address.${l}`)} onChange={(address) => set({ address })} />
              <BilingualField label="City" value={values.city} maxLength={120} errors={(l) => error(`city.${l}`)} onChange={(city) => set({ city })} />
              <TextField label="Google Maps link" type="url" placeholder="https://maps.app.goo.gl/…" hint="In Google Maps, choose Share and paste the link here. “Get directions” opens it." value={values.maps_url ?? ""} error={error("maps_url") && "Please paste a link from Google Maps."} onChange={(e) => set({ maps_url: e.target.value })} />
              <TextField label="Map position" placeholder="11.5564,104.9340" hint="Coordinates or a place name for the embedded map. Left empty, the address is used." value={values.map_query ?? ""} error={error("map_query")} onChange={(e) => set({ map_query: e.target.value })} />
              <VenuePhotos photos={values.photos} onChange={(photos) => set({ photos })} />
            </>
          )}
        />
      </Card>

      <Card title="Order of the day">
        <Collection<ScheduleRow, { starts_at: string; title: DraftText; note: DraftText }>
          path="/schedule-items"
          noun="moment"
          empty="Nothing scheduled yet"
          name={(row) => plain(row.title)}
          summary={(row) => (
            <>
              <p className="font-display text-lg leading-snug">{plain(row.title)}</p>
              <p className="text-sm text-ink/70">{wallTime(row.starts_at)}</p>
            </>
          )}
          draft={(row, rows) => ({ starts_at: row?.starts_at ?? rows.at(-1)?.starts_at ?? start, title: row?.title ?? null, note: row?.note ?? null })}
          form={({ values, set, error }) => (
            <>
              <TextField label="Time" type="datetime-local" className="sm:!w-72" value={values.starts_at} error={error("starts_at")} onChange={(e) => set({ starts_at: e.target.value })} />
              <BilingualField label="Title" value={values.title} maxLength={120} errors={(l) => error(`title.${l}`)} onChange={(title) => set({ title })} />
              <BilingualField label="Note" value={values.note} maxLength={300} errors={(l) => error(`note.${l}`)} onChange={(note) => set({ note })} />
            </>
          )}
        />
      </Card>

      <SectionCopy texts={[{ key: "detailsTitle", label: "Heading" }, { key: "detailsIntro", label: "Introduction", rows: 2 }, { key: "scheduleTitle", label: "Schedule heading" }, { key: "locationTitle", label: "Location heading" }]} />
    </>
  );
}

/** Loads its own options, so a venue added a moment ago is already here. */
function VenueSelect({ value, error, onChange }: { value: number | null; error?: string; onChange: (id: number | null) => void }) {
  const { data } = useResource<{ data: VenueRow[] }>("/venues");
  return (
    <Select label="Venue" value={value ?? ""} error={error} disabled={!data} onChange={(e) => onChange(Number(e.target.value) || null)}>
      <option value="">{data ? "No venue" : "Loading…"}</option>
      {data?.data.map((venue) => (
        <option key={venue.id} value={venue.id}>
          {plain(venue.name)}
        </option>
      ))}
    </Select>
  );
}

function VenuePhotos({ photos, onChange }: { photos: Media[]; onChange: (photos: Media[]) => void }) {
  const [picking, setPicking] = useState(false);
  const move = (index: number, by: number) => {
    const next = [...photos];
    const [photo] = next.splice(index, 1);
    next.splice(index + by, 0, photo);
    onChange(next);
  };
  return (
    <div role="group" aria-label="Photographs">
      <p className="mb-1.5 text-[0.9375rem] text-ink/85">Photographs</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, i) => (
          <li key={photo.id} className="border border-gold/40 bg-white">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Thumb media={photo} />
            </div>
            <div className="flex justify-between">
              <IconButton label="Move earlier" icon={ArrowLeft} disabled={i === 0} onClick={() => move(i, -1)} className="!size-10" />
              <IconButton label="Remove" icon={X} onClick={() => onChange(photos.filter((p) => p.id !== photo.id))} className="!size-10" />
              <IconButton label="Move later" icon={ArrowRight} disabled={i === photos.length - 1} onClick={() => move(i, 1)} className="!size-10" />
            </div>
          </li>
        ))}
      </ul>
      <Button variant="quiet" icon={Plus} className="mt-2 !px-3" onClick={() => setPicking(true)}>
        Add photographs
      </Button>
      <p className="text-sm text-ink/65">The first is shown largest.</p>
      <MediaMultiPicker
        open={picking}
        title="Add venue photographs"
        uploadTo="venue"
        action="Add to venue"
        onClose={() => setPicking(false)}
        onPick={(picked) => {
          onChange([...photos, ...picked.filter((m) => !photos.some((p) => p.id === m.id))].slice(0, 20));
          setPicking(false);
        }}
      />
    </div>
  );
}
