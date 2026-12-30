"use client";

import { Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { fileSize } from "../format";
import { useDebounced, useResource } from "../hooks";
import type { Media, MediaCategory, Page } from "../types";
import { Empty, Failed, Filter, Loading, Pagination, SearchField } from "../ui";
import { categories } from "./categories";
import { MediaEditor } from "./MediaEditor";
import { Thumb } from "./Thumb";
import { Uploader } from "./Uploader";

interface MediaBrowserProps {
  /** Where new uploads are filed when no category is chosen. */
  uploadTo?: MediaCategory;
  /** Given in a picker; otherwise clicking an image opens it. */
  selected?: number[];
  onSelect?: (media: Media) => void;
}

/** Upload, search and browse. Shared by the library page and every image picker. */
export function MediaBrowser({ uploadTo = "other", selected, onSelect }: MediaBrowserProps) {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<number | null>(null);
  const term = useDebounced(search.trim());
  useEffect(() => setPage(1), [category, term, sort]);

  const query = new URLSearchParams({ sort, page: String(page), ...(category && { category }), ...(term && { search: term }) });
  const { data, error, loading, reload, setData } = useResource<Page<Media>>(`/media?${query}`);

  const uploaded = useCallback(
    (media: Media) => {
      void reload();
      onSelect?.(media);
    },
    [reload, onSelect],
  );

  return (
    <>
      <Uploader category={(category || uploadTo) as MediaCategory} onUploaded={uploaded} />
      <div className="mb-5 flex flex-wrap gap-3">
        <SearchField label="Search by name or description" value={search} onChange={setSearch} />
        <Filter label="Category" value={category} onChange={setCategory} options={[["", "All categories"], ...categories]} />
        <Filter label="Order" value={sort} onChange={setSort} options={[["newest", "Newest first"], ["oldest", "Oldest first"], ["name", "By name"], ["largest", "Largest first"]]} />
      </div>
      {!data && error ? (
        <Failed message={error} retry={reload} />
      ) : !data ? (
        <Loading rows={3} />
      ) : data.data.length === 0 ? (
        <Empty title={term || category ? "No photographs match" : "The library is empty"} />
      ) : (
        <>
          <ul className={`grid grid-cols-2 gap-3 transition-opacity sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 ${loading ? "opacity-60" : ""}`}>
            {data.data.map((media) => {
              const chosen = selected?.includes(media.id);
              return (
                <li key={media.id}>
                  <button
                    type="button"
                    aria-pressed={selected ? chosen : undefined}
                    onClick={() => (onSelect ? onSelect(media) : setEditing(media.id))}
                    className={`group block w-full border bg-white p-1.5 text-left transition-colors ${chosen ? "border-gold-dark bg-gold/25" : "border-gold/35 hover:border-gold-dark"}`}
                  >
                    <span className="relative block aspect-square overflow-hidden bg-cream">
                      <Thumb media={media} sizes="(min-width: 1024px) 260px, 45vw" />
                      {chosen && (
                        <span className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-gold-dark text-white">
                          <Check className="size-4" strokeWidth={2} aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="block truncate px-1 pt-2 text-[0.9375rem]">{media.alt.en || media.alt.km || media.filename}</span>
                    <span className="block truncate px-1 pb-1 text-sm text-ink/65">
                      {media.width} × {media.height}, {fileSize(media.size)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Pagination page={data.current_page} last={data.last_page} total={data.total} onChange={setPage} />
        </>
      )}
      {editing !== null && (
        <MediaEditor
          id={editing}
          onClose={() => setEditing(null)}
          onChanged={(media) => setData((d) => ({ ...d, data: d.data.map((m) => (m.id === media.id ? media : m)) }))}
          onDeleted={() => void reload()}
        />
      )}
    </>
  );
}
