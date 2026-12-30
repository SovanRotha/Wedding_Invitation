"use client";

import { History, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { templateOf } from "@/site/templates";
import { admin, messageOf } from "../api";
import { useConfirm, useToast } from "../feedback";
import { fileSize, plain, when } from "../format";
import { useDebounced, useResource } from "../hooks";
import { People, roleNames } from "../People";
import type { Ability, Account, ActivityRow, Page, SystemData, VersionRow } from "../types";
import { Badge, Button, Card, DataTable, Empty, Failed, Filter, Loading, PageHeader, Pagination, SearchField, Toggle } from "../ui";

const tabs = { control: "Control", people: "People", versions: "Versions", activity: "Activity" };
type Tab = keyof typeof tabs;

export function SuperAdmin() {
  const [tab, setTab] = useState<Tab>("control");
  return (
    <>
      <PageHeader title="Super Admin" intro="Who may use this dashboard, what they may do, and everything they have done." />
      <div role="group" aria-label="Super Admin sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-gold/50">
        {(Object.keys(tabs) as Tab[]).map((key) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)} className={`-mb-px min-h-11 shrink-0 border-b-2 px-3 text-base sm:px-4 transition-colors ${tab === key ? "border-gold-dark text-ink" : "border-transparent text-ink/70 hover:text-ink"}`}>
            {tabs[key]}
          </button>
        ))}
      </div>
      {tab === "control" && <Control />}
      {tab === "people" && <People />}
      {tab === "versions" && <Versions />}
      {tab === "activity" && <Activity />}
    </>
  );
}

/* ---------- Lock, permissions, status ---------- */

const abilities: [Ability, string, string][] = [
  ["content", "Content", "Words, photographs, music, appearance, publishing"],
  ["guests", "Guests", "Guest list, replies, guestbook"],
  ["settings", "Settings", "Taking the website offline, team accounts"],
];

function Control() {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, reload, setData } = useResource<{ data: SystemData }>("/system");
  if (!data) return error ? <Failed message={error} retry={reload} /> : <Loading />;
  const { locked, permissions, status } = data.data;

  const change = async (next: Partial<Pick<SystemData, "locked" | "permissions">>) => {
    setData((d) => ({ data: { ...d.data, ...next } }));
    try {
      await admin.patch("/system", next);
      toast("Saved. This applies at once.");
      // The banner across the dashboard comes from the server.
      if ("locked" in next) router.refresh();
    } catch (e) {
      toast(messageOf(e), "error");
      void reload();
    }
  };
  const lock = async (on: boolean) => {
    if (on && !(await confirm({ title: "Lock the dashboard?", body: "Everyone except super admins can look but not change anything until you unlock it. Guests can still open the invitation and reply.", action: "Lock dashboard" }))) return;
    void change({ locked: on });
  };
  const allow = (role: keyof SystemData["permissions"], ability: Ability, on: boolean) =>
    change({ permissions: { ...permissions, [role]: on ? [...permissions[role], ability] : permissions[role].filter((a) => a !== ability) } });

  const facts: [string, string][] = [
    ["Photographs", `${status.photos} (${fileSize(status.photosSize)})`],
    ["Stored on", status.storage],
    ["Database", fileSize(status.databaseSize)],
    ["Guests", String(status.guests)],
    ["Replies", String(status.replies)],
  ];
  return (
    <>
      <Card title="Dashboard lock">
        <Toggle label={locked ? "Locked: only super admins can make changes" : "Unlocked: everyone can work as usual"} hint="Useful once the invitations are out and nothing should move by accident." checked={locked} onChange={lock} />
      </Card>

      <Card title="What each role may do" hint="Changes apply at once to everyone with that role. Super admins can always do everything.">
        <div className="flex flex-col divide-y divide-gold/30 border-y border-gold/30">
          {(Object.keys(permissions) as (keyof SystemData["permissions"])[]).map((role) => (
            <fieldset key={role} className="grid gap-x-6 gap-y-3 py-5 md:grid-cols-[9rem_repeat(3,1fr)]">
              <legend className="contents">
                <span className="font-display text-xl">{roleNames[role]}</span>
              </legend>
              {abilities.map(([ability, name, note]) => (
                <Toggle key={ability} label={name} hint={note} checked={permissions[role].includes(ability)} onChange={(on) => allow(role, ability, on)} />
              ))}
            </fieldset>
          ))}
        </div>
      </Card>

      <Card title="System">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt className="text-sm text-ink/65">{name}</dt>
              <dd className="mt-0.5 font-display text-xl leading-snug">{value}</dd>
            </div>
          ))}
        </dl>
        {status.debug && (
          <p className="mt-6 flex items-start gap-3 border-t border-gold/40 pt-5 text-[0.9375rem] leading-relaxed text-[#8a3224]">
            <TriangleAlert className="mt-1 size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            Debug mode is on, which is right while building. Before the website goes public, set APP_DEBUG=false in backend/.env, or errors could reveal private details.
          </p>
        )}
      </Card>
    </>
  );
}

/* ---------- Published versions ---------- */

function Versions() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, reload } = useResource<{ data: VersionRow[] }>("/publications");
  const [busy, setBusy] = useState<number | null>(null);
  const restore = async (v: VersionRow) => {
    if (!(await confirm({ title: `Go back to ${when(v.at)}?`, body: "Guests see that version at once. The draft everyone is working on stays as it is, so publishing again brings the newer work back.", action: "Restore this version" }))) return;
    setBusy(v.id);
    try {
      await admin.post(`/publications/${v.id}/restore`);
      toast("Restored. Guests now see that version.");
      void reload();
    } catch (e) {
      toast(messageOf(e), "error");
    } finally {
      setBusy(null);
    }
  };
  return (
    <Card title="Published versions" hint="The last 20 are kept. Restoring brings back words, layout and design. Photographs replaced or deleted since then stay as they are now.">
      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : data.data.length === 0 ? (
        <Empty title="Nothing has been published yet" />
      ) : (
        <DataTable
          caption="Published versions"
          rows={data.data}
          columns={[
            { header: "Published", cell: (v) => <span className="flex flex-wrap items-center gap-2">{when(v.at)}{v.live && <Badge tone="gold">Live now</Badge>}</span> },
            { header: "By", cell: (v) => v.by ?? "Setup, or a removed account" },
            { header: "Template", cell: (v) => templateOf(v.template).name },
            { header: "Names", cell: (v) => <span className="[overflow-wrap:anywhere]">{plain(v.groom)} &amp; {plain(v.bride)}</span> },
          ]}
          actions={(v) => (v.live ? null : <Button variant="quiet" icon={History} busy={busy === v.id} disabled={busy !== null} onClick={() => restore(v)}>Restore</Button>)}
        />
      )}
    </Card>
  );
}

/* ---------- Activity ---------- */

function Activity() {
  const [search, setSearch] = useState("");
  const [person, setPerson] = useState("");
  const [page, setPage] = useState(1);
  const term = useDebounced(search.trim());
  useEffect(() => setPage(1), [term, person]);
  const people = useResource<{ data: Account[] }>("/users").data?.data ?? [];
  const query = new URLSearchParams({ page: String(page), ...(term && { search: term }), ...(person && { user_id: person }) });
  const { data, error, reload } = useResource<Page<ActivityRow>>(`/activity?${query}`);
  return (
    <Card title="Activity" hint="Sign-ins, changes and downloads from the last 180 days. It shows which fields were changed, not what was typed.">
      <div className="mb-5 flex flex-wrap gap-3">
        <SearchField label="Search activity" value={search} onChange={setSearch} />
        <Filter label="Person" value={person} onChange={setPerson} options={[["", "Everyone"], ...people.map((p): [string, string] => [String(p.id), p.name])]} />
      </div>
      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : data.data.length === 0 ? (
        <Empty title={term || person ? "Nothing matches" : "Nothing has happened yet"} />
      ) : (
        <>
          <DataTable
            caption="Activity"
            rows={data.data}
            columns={[
              { header: "When", cell: (a) => <span className="whitespace-nowrap">{when(a.created_at)}</span> },
              { header: "Who", cell: (a) => <span className="[overflow-wrap:anywhere]">{a.user_name}</span> },
              { header: "What", cell: (a) => <span className="leading-snug">{a.action}{a.detail && <span className="block text-sm text-ink/65 [overflow-wrap:anywhere]">{a.detail}</span>}</span> },
              { header: "Address", cell: (a) => <span className="text-sm text-ink/65">{a.ip}</span> },
            ]}
          />
          <Pagination page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
        </>
      )}
    </Card>
  );
}
