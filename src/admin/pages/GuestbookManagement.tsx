"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { admin, messageOf } from "../api";
import { useConfirm, useToast } from "../feedback";
import { when } from "../format";
import { useDebounced, useResource } from "../hooks";
import { LiveSwitches } from "../LiveSwitches";
import type { Page, WishRow } from "../types";
import { Badge, Button, Empty, Failed, Filter, IconButton, Loading, PageHeader, Pagination, SearchField, Toggle } from "../ui";

export function GuestbookManagement() {
  const toast = useToast();
  const confirm = useConfirm();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const term = useDebounced(search.trim());
  useEffect(() => setPage(1), [term, status]);
  const query = new URLSearchParams({ page: String(page), ...(term && { search: term }), ...(status && { status }) });
  const { data, error, reload, setData } = useResource<Page<WishRow>>(`/wishes?${query}`);

  const show = async (wish: WishRow, approved: boolean) => {
    try {
      await admin.patch(`/wishes/${wish.id}`, { approved });
      setData((d) => ({ ...d, data: d.data.map((w) => (w.id === wish.id ? { ...w, approved } : w)) }));
      toast(approved ? "Shown in the guestbook." : "Hidden from guests.");
    } catch (e) {
      toast(messageOf(e), "error");
    }
  };
  const remove = async (wish: WishRow) => {
    if (!(await confirm({ title: `Delete the wish from ${wish.name}?`, body: "This cannot be undone. Hiding it keeps it here for you.", action: "Delete wish" }))) return;
    try {
      await admin.delete(`/wishes/${wish.id}`);
      toast("Wish deleted.");
      void reload();
    } catch (e) {
      toast(messageOf(e), "error");
    }
  };

  return (
    <>
      <PageHeader title="Guestbook" intro="Wishes and blessings from your guests. Showing or hiding one takes effect at once." />
      <LiveSwitches title="Signing the book">
        {(settings, change) => (
          <div className="flex flex-col gap-4">
            <Toggle label="Accept new wishes" checked={settings.guestbook_open} onChange={(guestbook_open) => change({ guestbook_open })} />
            <Toggle label="Read each wish before it appears" hint="New wishes stay hidden until you show them." checked={settings.wishes_need_approval} onChange={(wishes_need_approval) => change({ wishes_need_approval })} />
          </div>
        )}
      </LiveSwitches>
      <div className="mb-5 flex flex-wrap gap-3">
        <SearchField label="Search wishes" value={search} onChange={setSearch} />
        <Filter label="Status" value={status} onChange={setStatus} options={[["", "All wishes"], ["shown", "Shown"], ["hidden", "Hidden or waiting"]]} />
      </div>
      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading />
      ) : data.data.length === 0 ? (
        <Empty title={term || status ? "No wishes match" : "The first page is still blank"} />
      ) : (
        <>
          <ul className="gap-4 lg:columns-2">
            {data.data.map((wish) => (
              <li key={wish.id} className="mb-4 break-inside-avoid border border-gold/35 bg-white p-5">
                <p className={`whitespace-pre-line font-display text-xl leading-snug [overflow-wrap:anywhere] ${wish.approved ? "" : "opacity-60"}`}>{wish.message}</p>
                <div className="mt-3 flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{wish.name}</p>
                    <p className="text-sm text-ink/65">{when(wish.created_at)}</p>
                  </div>
                  {wish.approved ? (
                    <IconButton label={`Hide the wish from ${wish.name}`} icon={Eye} onClick={() => show(wish, false)} />
                  ) : (
                    <>
                      <Badge>Hidden</Badge>
                      <Button variant="line" icon={EyeOff} className="!px-3" onClick={() => show(wish, true)}>Show</Button>
                    </>
                  )}
                  <IconButton label={`Delete the wish from ${wish.name}`} icon={Trash2} onClick={() => remove(wish)} />
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
        </>
      )}
    </>
  );
}
