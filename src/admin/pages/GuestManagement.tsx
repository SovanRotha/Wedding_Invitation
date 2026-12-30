"use client";

import { Check, Copy, Download, ExternalLink, Link2, ListPlus, MailCheck, Pencil, Plus, Trash2 } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useEffect, useRef, useState } from "react";
import { useCopy } from "@/lib/useCopy";
import { admin, messageOf } from "../api";
import { useConfirm, useToast } from "../feedback";
import { day, plain } from "../format";
import { useDebounced, useForm, useResource } from "../hooks";
import type { GuestRow, Page } from "../types";
import { Badge, BilingualField, Button, buttonClass, DataTable, Dialog, Empty, Failed, Filter, IconButton, Loading, PageHeader, Pagination, SearchField, Select, TextArea, TextField, Toggle } from "../ui";
import { RsvpDialog } from "./RsvpManagement";

const sides = { both: "Both families", groom: "Groom’s side", bride: "Bride’s side" };

export function GuestManagement() {
  const toast = useToast();
  const confirm = useConfirm();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [side, setSide] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<GuestRow | "new" | null>(null);
  const [importing, setImporting] = useState(false);
  const [linking, setLinking] = useState<GuestRow | "general" | null>(null);
  const [replying, setReplying] = useState<GuestRow | null>(null);
  const term = useDebounced(search.trim());
  useEffect(() => setPage(1), [term, status, side]);

  const filters = new URLSearchParams({ ...(term && { search: term }), ...(status && { status }), ...(side && { side }) });
  const { data, error, loading, reload } = useResource<Page<GuestRow>>(`/guests?${filters}&page=${page}`);

  const remove = async (row: GuestRow) => {
    const yes = await confirm({ title: `Remove ${plain(row.name)}?`, body: row.rsvp ? "Their reply is deleted too, and their personal link stops greeting them by name." : "Their personal link will stop greeting them by name.", action: "Remove guest" });
    if (!yes) return;
    try {
      await admin.delete(`/guests/${row.id}`);
      toast("Guest removed.");
      void reload();
    } catch (e) {
      toast(messageOf(e), "error");
    }
  };

  const addButton = (
    <Button icon={Plus} onClick={() => setEditing("new")}>
      Add guest
    </Button>
  );
  return (
    <>
      <PageHeader title="Guest Management" intro="Each guest gets a personal link that greets them by name and holds their seats.">
        <Button variant="line" icon={Link2} onClick={() => setLinking("general")}>
          General link
        </Button>
        <Button variant="line" icon={ListPlus} onClick={() => setImporting(true)}>
          Add many
        </Button>
        {addButton}
      </PageHeader>
      <div className="mb-5 flex flex-wrap gap-3">
        <SearchField label="Search by name or phone" value={search} onChange={setSearch} />
        <Filter label="Reply" value={status} onChange={setStatus} options={[["", "Any reply"], ["pending", "Pending"], ["attending", "Attending"], ["declined", "Declined"]]} />
        <Filter label="Side" value={side} onChange={setSide} options={[["", "All sides"], ...Object.entries(sides)]} />
        <a href={`/api/admin/guests/export?${filters}`} download className={buttonClass("line")}>
          <Download className="size-4" strokeWidth={1.5} aria-hidden="true" />
          Export CSV
        </a>
      </div>

      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : data.data.length === 0 ? (
        <Empty title={term || status || side ? "No guests match" : "The guest list is empty"}>{!(term || status || side) && addButton}</Empty>
      ) : (
        <div className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
          <DataTable
            caption="Guests"
            rows={data.data}
            columns={[
              { header: "Guest", cell: (g) => <>{plain(g.name)}{g.name?.en && g.name.km && <span lang="km" className="block text-base text-ink/70">{g.name.km}</span>}{g.notes && <span className="block font-body text-sm text-ink/65">{g.notes}</span>}</> },
              { header: "Side", cell: (g) => sides[g.side] },
              { header: "Seats", cell: (g) => g.seats, className: "tabular-nums" },
              { header: "Invited", cell: (g) => (g.invited_at ? day(g.invited_at) : "Not yet") },
              { header: "Opened", cell: (g) => (g.visits_count ? `${g.visits_count}×` : "–"), className: "tabular-nums" },
              { header: "Reply", cell: (g) => (!g.rsvp ? <Badge>Pending</Badge> : g.rsvp.attending ? <Badge tone="gold">Coming, {g.rsvp.party_size}</Badge> : <Badge tone="red">Declined</Badge>) },
            ]}
            actions={(g) => (
              <>
                <IconButton label={`Invitation link for ${plain(g.name)}`} icon={Link2} onClick={() => setLinking(g)} />
                <IconButton label={`${g.rsvp ? "Edit" : "Record"} reply for ${plain(g.name)}`} icon={MailCheck} onClick={() => setReplying(g)} />
                <IconButton label={`Edit ${plain(g.name)}`} icon={Pencil} onClick={() => setEditing(g)} />
                <IconButton label={`Remove ${plain(g.name)}`} icon={Trash2} onClick={() => remove(g)} />
              </>
            )}
          />
          <Pagination page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
        </div>
      )}

      {editing && <GuestDialog row={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={reload} />}
      {importing && <ImportDialog onClose={() => setImporting(false)} onSaved={reload} />}
      {linking && <LinkDialog guest={linking === "general" ? null : linking} onClose={() => setLinking(null)} />}
      {replying && <RsvpDialog row={replying.rsvp} guest={{ id: replying.id, name: plain(replying.name), phone: replying.phone ?? "" }} onClose={() => setReplying(null)} onSaved={reload} />}
    </>
  );
}

function GuestDialog({ row, onClose, onSaved }: { row: GuestRow | null; onClose: () => void; onSaved: () => void }) {
  const { values, set, error, saving, submit } = useForm({ name: row?.name ?? null, phone: row?.phone ?? "", side: row?.side ?? ("both" as GuestRow["side"]), seats: row?.seats ?? 2, notes: row?.notes ?? "", invited: Boolean(row?.invited_at) });
  const save = async () => {
    if (await submit(() => (row ? admin.put(`/guests/${row.id}`, values) : admin.post("/guests", values)), "Guest saved.")) {
      onSaved();
      onClose();
    }
  };
  return (
    <Dialog open onClose={onClose} title={row ? "Edit guest" : "Add guest"}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void save(); }} className="flex flex-col gap-5">
        <BilingualField label="Name" hint="As the invitation should greet them, for example “Mr. Vannak & Family”." value={values.name} maxLength={120} errors={(l) => error(`name.${l}`)} onChange={(name) => set({ name })} />
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField label="Seats" type="number" min={1} max={50} value={values.seats} error={error("seats")} onChange={(e) => set({ seats: Number(e.target.value) })} />
          <Select label="Side" value={values.side} onChange={(e) => set({ side: e.target.value as GuestRow["side"] })}>
            {Object.entries(sides).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </Select>
          <TextField label="Phone" type="tel" value={values.phone} error={error("phone")} maxLength={30} onChange={(e) => set({ phone: e.target.value })} />
        </div>
        <TextArea label="Notes" hint="Only you can see these." rows={2} value={values.notes} maxLength={1000} onChange={(e) => set({ notes: e.target.value })} />
        <Toggle label="Invitation sent" checked={values.invited} onChange={(invited) => set({ invited })} />
        <div className="flex justify-end gap-3 border-t border-gold/40 pt-5">
          <Button variant="line" onClick={onClose}>Cancel</Button>
          <Button type="submit" busy={saving}>Save guest</Button>
        </div>
      </form>
    </Dialog>
  );
}

function ImportDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { values, set, error, saving, submit } = useForm({ lines: "", side: "both" });
  const count = values.lines.split(/\n/).filter((line) => line.trim()).length;
  const save = async () => {
    if (await submit(() => admin.post("/guests/import", values), `${count} ${count === 1 ? "guest" : "guests"} added.`)) {
      onSaved();
      onClose();
    }
  };
  return (
    <Dialog open onClose={onClose} title="Add many guests">
      <div className="flex flex-col gap-5">
        <TextArea label="One guest per line" rows={10} hint="Name, seats, phone. Seats and phone are optional, and columns copied from a spreadsheet work too." placeholder={"Mr. Vannak & Family, 5, 012 345 678\nMiss Bopha, 2\nJames & Emily"} value={values.lines} error={error("lines")} onChange={(e) => set({ lines: e.target.value })} />
        <Select label="Side" value={values.side} onChange={(e) => set({ side: e.target.value })} className="sm:!w-60">
          {Object.entries(sides).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </Select>
        <div className="flex justify-end gap-3 border-t border-gold/40 pt-5">
          <Button variant="line" onClick={onClose}>Cancel</Button>
          <Button onClick={save} busy={saving} disabled={!count}>{count ? `Add ${count} ${count === 1 ? "guest" : "guests"}` : "Add guests"}</Button>
        </div>
      </div>
    </Dialog>
  );
}

function LinkDialog({ guest, onClose }: { guest: GuestRow | null; onClose: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [state, copy] = useCopy();
  const url = guest ? `${location.origin}/invite/${guest.slug}` : name.trim() ? `${location.origin}/?to=${encodeURIComponent(name.trim())}` : `${location.origin}/`;
  const download = () => {
    const link = document.createElement("a");
    link.href = canvas.current!.toDataURL("image/png");
    link.download = `invitation-${guest?.slug ?? (name.trim() || "general")}.png`;
    link.click();
  };
  return (
    <Dialog open onClose={onClose} title={guest ? plain(guest.name) : "General invitation"} size="sm">
      <div className="flex flex-col items-center text-center">
        {!guest && (
          <div className="mb-5 w-full text-left">
            <TextField label="Greet someone by name (optional)" placeholder="Mr. & Mrs. Sok" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <QRCodeCanvas ref={canvas} value={url} size={960} marginSize={3} level="M" fgColor="#33291F" title="QR code for this invitation" style={{ width: 200, height: 200 }} className="border border-gold" />
        <p className="mt-4 text-[0.9375rem] [overflow-wrap:anywhere]">{url}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Button icon={state === "copied" ? Check : Copy} onClick={() => copy(url)}>
            <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Couldn’t copy" : "Copy link"}</span>
          </Button>
          <Button variant="line" icon={Download} onClick={download}>Save QR code</Button>
          <a href={url} target="_blank" rel="noreferrer" className={buttonClass("quiet")}>
            <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden="true" />
            Open
          </a>
        </div>
      </div>
    </Dialog>
  );
}
