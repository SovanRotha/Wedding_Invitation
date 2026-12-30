"use client";

import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { Diet } from "@/lib/types";
import { admin, messageOf } from "../api";
import { dietNames, diets } from "../diets";
import { useConfirm, useToast } from "../feedback";
import { plain, when } from "../format";
import { useDebounced, useForm, useResource } from "../hooks";
import { LiveSwitches } from "../LiveSwitches";
import type { Page, RsvpRow, RsvpStats } from "../types";
import { Badge, Button, buttonClass, DataTable, Dialog, Empty, Failed, Filter, IconButton, Loading, PageHeader, Pagination, SearchField, TextArea, TextField, Toggle } from "../ui";

export function RsvpManagement() {
  const toast = useToast();
  const confirm = useConfirm();
  const [search, setSearch] = useState("");
  const [attending, setAttending] = useState("");
  const [diet, setDiet] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<RsvpRow | "new" | null>(null);
  const term = useDebounced(search.trim());
  useEffect(() => setPage(1), [term, attending, diet, sort]);

  const filters = new URLSearchParams({ sort, ...(term && { search: term }), ...(attending && { attending }), ...(diet && { diet }) });
  const { data, error, loading, reload } = useResource<Page<RsvpRow>>(`/rsvps?${filters}&page=${page}`);
  const stats = useResource<{ data: RsvpStats }>("/rsvps/stats");
  const refresh = () => {
    void reload();
    void stats.reload();
  };

  const remove = async (row: RsvpRow) => {
    if (!(await confirm({ title: `Delete the reply from ${row.name}?`, body: "They can still reply again from their invitation.", action: "Delete reply" }))) return;
    try {
      await admin.delete(`/rsvps/${row.id}`);
      toast("Reply deleted.");
      refresh();
    } catch (e) {
      toast(messageOf(e), "error");
    }
  };

  const numbers = stats.data?.data;
  const filtered = Boolean(term || attending || diet);
  return (
    <>
      <PageHeader title="RSVP Management" intro="Every reply, from personal invitations and from the general link.">
        <a href={`/api/admin/rsvps/export?${filters}`} download className={buttonClass("line")}>
          <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Export CSV
        </a>
        <Button icon={Plus} onClick={() => setEditing("new")}>
          Add reply
        </Button>
      </PageHeader>

      <dl className="mb-6 grid grid-cols-2 gap-px border border-gold/35 bg-gold/35 sm:grid-cols-4">
        {([["Confirmed", numbers?.confirmed], ["Declined", numbers?.declined], ["Pending guests", numbers?.pending], ["Expected attendees", numbers?.expected]] as const).map(([label, value]) => (
          <div key={label} className="bg-white p-5">
            <dt className="text-[0.9375rem] text-ink/75">{label}</dt>
            <dd className="mt-1 text-3xl leading-tight">{value?.toLocaleString("en") ?? "–"}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-5 flex flex-wrap gap-3">
        <SearchField label="Search by name, phone or message" value={search} onChange={setSearch} />
        <Filter label="Attendance" value={attending} onChange={setAttending} options={[["", "All replies"], ["yes", "Attending"], ["no", "Declined"]]} />
        <Filter label="Dietary preference" value={diet} onChange={setDiet} options={[["", "Any diet"], ...diets.map((d): [string, string] => [d, dietNames[d]])]} />
        <Filter label="Order" value={sort} onChange={setSort} options={[["newest", "Newest first"], ["oldest", "Oldest first"], ["name", "By name"], ["party", "Largest party"]]} />
      </div>

      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : data.data.length === 0 ? (
        <Empty title={filtered ? "No replies match" : "No replies yet"} />
      ) : (
        <div className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
          <DataTable
            caption="Replies"
            rows={data.data}
            columns={[
              { header: "Guest", cell: (r) => <>{r.name}{r.guest && plain(r.guest.name) !== r.name && <span className="block font-body text-sm text-ink/65">Invited as {plain(r.guest.name)}</span>}</> },
              { header: "Phone", cell: (r) => (r.phone ? <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="whitespace-nowrap underline decoration-gold underline-offset-4">{r.phone}</a> : "–") },
              { header: "Reply", cell: (r) => (r.attending ? <Badge tone="gold">Attending</Badge> : <Badge tone="red">Declined</Badge>) },
              { header: "Guests", cell: (r) => r.party_size, className: "tabular-nums" },
              { header: "Dietary", cell: (r) => [...r.diets.map((d) => dietNames[d]), r.diet_note].filter(Boolean).join(", ") || "–" },
              { header: "Message", cell: (r) => r.message || "–", className: "md:min-w-48" },
              { header: "Submitted", cell: (r) => <span className="text-sm">{when(r.created_at)}</span> },
            ]}
            actions={(r) => (
              <>
                <IconButton label={`Edit reply from ${r.name}`} icon={Pencil} onClick={() => setEditing(r)} />
                <IconButton label={`Delete reply from ${r.name}`} icon={Trash2} onClick={() => remove(r)} />
              </>
            )}
          />
          <Pagination page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
        </div>
      )}

      <div className="mt-8">
        <LiveSwitches title="Replying" hint="These take effect at once.">
          {(settings, change) => (
            <div className="flex flex-col gap-5">
              <Toggle label="Accept replies" hint="Off, the form is replaced by a note that replies are closed." checked={settings.rsvp_open} onChange={(rsvp_open) => change({ rsvp_open })} />
              <TextField
                key={settings.open_invite_seats}
                label="Largest party on the general link"
                hint="Personal invitations use the seats set for each guest."
                type="number"
                min={1}
                max={50}
                className="!w-28"
                defaultValue={settings.open_invite_seats}
                onBlur={(e) => {
                  const seats = Number(e.target.value);
                  if (seats !== settings.open_invite_seats) void change({ open_invite_seats: seats });
                }}
              />
            </div>
          )}
        </LiveSwitches>
      </div>
      {editing && <RsvpDialog row={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={refresh} />}
    </>
  );
}

/** Also opened from Guest Management, to record a reply given by phone. */
export function RsvpDialog({ row, guest, onClose, onSaved }: { row: RsvpRow | null; guest?: { id: number; name: string; phone: string }; onClose: () => void; onSaved: () => void }) {
  const { values, set, error, saving, submit } = useForm({
    guest_id: row?.guest_id ?? guest?.id ?? null,
    name: row?.name ?? guest?.name ?? "",
    phone: row?.phone ?? guest?.phone ?? "",
    attending: row?.attending ?? true,
    party_size: row?.party_size || 1,
    diets: row?.diets ?? ([] as Diet[]),
    diet_note: row?.diet_note ?? "",
    message: row?.message ?? "",
  });
  const save = async () => {
    if (await submit(() => (row ? admin.put(`/rsvps/${row.id}`, values) : admin.post("/rsvps", values)), "Reply saved.")) {
      onSaved();
      onClose();
    }
  };
  return (
    <Dialog open onClose={onClose} title={row ? "Edit reply" : "Add reply"}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void save(); }} className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" value={values.name} error={error("name") ?? error("guest_id")} maxLength={120} onChange={(e) => set({ name: e.target.value })} />
          <TextField label="Phone" type="tel" value={values.phone} error={error("phone")} maxLength={30} onChange={(e) => set({ phone: e.target.value })} />
        </div>
        <Toggle label="Attending" checked={values.attending} onChange={(attending) => set({ attending })} />
        {values.attending && (
          <>
            <TextField label="Number of guests" type="number" min={1} max={100} className="!w-28" value={values.party_size} error={error("party_size")} onChange={(e) => set({ party_size: Number(e.target.value) })} />
            <fieldset>
              <legend className="mb-1 text-[0.9375rem] text-ink/85">Dietary preferences</legend>
              <div className="flex flex-wrap gap-x-6">
                {diets.map((diet) => (
                  <label key={diet} className="flex min-h-11 cursor-pointer items-center gap-2.5">
                    <input type="checkbox" className="size-4 accent-[var(--color-gold-dark)]" checked={values.diets.includes(diet)} onChange={(e) => set({ diets: e.target.checked ? [...values.diets, diet] : values.diets.filter((d) => d !== diet) })} />
                    {dietNames[diet]}
                  </label>
                ))}
              </div>
            </fieldset>
            <TextField label="Dietary note" value={values.diet_note} maxLength={200} onChange={(e) => set({ diet_note: e.target.value })} />
          </>
        )}
        <TextArea label="Message" rows={3} value={values.message} maxLength={600} onChange={(e) => set({ message: e.target.value })} />
        <div className="flex justify-end gap-3 border-t border-gold/40 pt-5">
          <Button variant="line" onClick={onClose}>Cancel</Button>
          <Button type="submit" busy={saving}>Save reply</Button>
        </div>
      </form>
    </Dialog>
  );
}
