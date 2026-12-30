"use client";

import { ArrowDown, ArrowUp, GripVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { Reorder, useDragControls } from "framer-motion";
import { useRef, useState, type ReactNode } from "react";
import { admin, messageOf } from "./api";
import { useConfirm, useToast } from "./feedback";
import { useForm, useResource } from "./hooks";
import type { Row } from "./types";
import { Button, Dialog, Empty, Failed, IconButton, Loading, Toggle } from "./ui";

/** Moves an item with the mouse, a finger, or the arrow buttons. `onDrop` fires once it settles. */
export function SortableList<T>({ items, idOf, nameOf, onChange, onDrop, children }: { items: T[]; idOf: (item: T) => string | number; nameOf: (item: T) => string; onChange: (items: T[]) => void; onDrop: (items: T[]) => void; children: (item: T) => ReactNode }) {
  const latest = useRef(items);
  latest.current = items;
  const byId = new Map(items.map((item) => [idOf(item), item]));
  const move = (index: number, by: number) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    onChange(next);
    onDrop(next);
  };
  return (
    <Reorder.Group axis="y" values={items.map(idOf)} onReorder={(ids: (string | number)[]) => onChange(ids.map((id) => byId.get(id)!))} className="border border-gold/35 bg-white">
      {items.map((item, i) => (
        <SortableItem key={idOf(item)} id={idOf(item)} name={nameOf(item)} first={i === 0} last={i === items.length - 1} onMove={(by) => move(i, by)} onDrop={() => onDrop(latest.current)}>
          {children(item)}
        </SortableItem>
      ))}
    </Reorder.Group>
  );
}

function SortableItem({ id, name, first, last, onMove, onDrop, children }: { id: string | number; name: string; first: boolean; last: boolean; onMove: (by: 1 | -1) => void; onDrop: () => void; children: ReactNode }) {
  const controls = useDragControls();
  return (
    <Reorder.Item value={id} dragListener={false} dragControls={controls} onDragEnd={onDrop} className="flex items-center gap-1 border-b border-gold/25 bg-white py-2 pr-2 last:border-b-0">
      <span aria-hidden="true" title="Drag to reorder" onPointerDown={(e) => controls.start(e)} className="grid h-11 w-9 shrink-0 cursor-grab touch-none place-items-center text-taupe active:cursor-grabbing">
        <GripVertical className="size-4" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex max-sm:flex-col">
        <IconButton label={`Move ${name} up`} icon={ArrowUp} disabled={first} onClick={() => onMove(-1)} className="max-sm:h-8" />
        <IconButton label={`Move ${name} down`} icon={ArrowDown} disabled={last} onClick={() => onMove(1)} className="max-sm:h-8" />
      </div>
    </Reorder.Item>
  );
}

export interface FormProps<D> {
  values: D;
  set: (change: Partial<D>) => void;
  error: (field: string) => string | undefined;
  isNew: boolean;
}

interface CollectionProps<T extends Row, D extends object> {
  /** API path, such as "/story-chapters". */
  path: string;
  /** "chapter", used in buttons and messages. */
  noun: string;
  empty: string;
  /** The on/off column, if the row has one. */
  toggle?: { field: "is_published" | "is_active"; label: string };
  name: (row: T) => string;
  summary: (row: T) => ReactNode;
  /** The editable values for a row, or for a new one. */
  draft: (row: T | null, rows: T[]) => D;
  form: (props: FormProps<D>) => ReactNode;
  /** What to send. Defaults to the values as they are. */
  payload?: (values: D) => unknown;
  /** Overrides how a new row is sent, for uploads. */
  create?: (values: D, onProgress: (fraction: number) => void) => Promise<unknown>;
  deleteNote?: string;
}

/** List, add, edit, hide, reorder and delete, for any hand-arranged content. */
export function Collection<T extends Row, D extends object>(props: CollectionProps<T, D>) {
  const { path, noun, empty, toggle = { field: "is_published", label: "Shown" }, name, summary, deleteNote } = props;
  const { data, error, reload, setData } = useResource<{ data: T[] }>(path);
  const [editing, setEditing] = useState<T | "new" | null>(null);
  const toast = useToast();
  const confirm = useConfirm();
  const setRows = (rows: T[]) => setData((d) => ({ ...d, data: rows }));

  /** Shows the change first, and puts things back if the server refuses. */
  const attempt = async (work: () => Promise<unknown>) => {
    try {
      await work();
    } catch (e) {
      toast(messageOf(e), "error");
      void reload();
    }
  };

  if (!data) return error ? <Failed message={error} retry={reload} /> : <Loading />;
  const rows = data.data;

  const remove = async (row: T) => {
    const yes = await confirm({ title: `Delete “${name(row)}”?`, body: deleteNote ?? "This cannot be undone. To keep it for later, switch it off instead.", action: `Delete ${noun}` });
    if (!yes) return;
    await attempt(async () => {
      await admin.delete(`${path}/${row.id}`);
      setRows(rows.filter((r) => r.id !== row.id));
      toast("Deleted.");
    });
  };

  const add = (
    <Button variant={rows.length ? "line" : "gold"} icon={Plus} onClick={() => setEditing("new")}>
      Add {noun}
    </Button>
  );
  return (
    <>
      {rows.length === 0 ? (
        <Empty title={empty}>{add}</Empty>
      ) : (
        <>
          <SortableList items={rows} idOf={(r) => r.id} nameOf={name} onChange={setRows} onDrop={(next) => attempt(() => admin.put(`${path}/order`, { ids: next.map((r) => r.id) }))}>
            {(row) => (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <div className={`min-w-44 flex-1 transition-opacity ${row[toggle.field] ? "" : "opacity-55"}`}>{summary(row)}</div>
                <div className="flex items-center">
                  <Toggle
                    hideLabel
                    label={`${toggle.label}: ${name(row)}`}
                    checked={Boolean(row[toggle.field])}
                    onChange={(on) => {
                      setRows(rows.map((r) => (r.id === row.id ? { ...r, [toggle.field]: on } : toggle.field === "is_active" && on ? { ...r, is_active: false } : r)));
                      void attempt(() => admin.patch(`${path}/${row.id}`, { [toggle.field]: on }));
                    }}
                  />
                  <IconButton label={`Edit ${name(row)}`} icon={Pencil} onClick={() => setEditing(row)} />
                  <IconButton label={`Delete ${name(row)}`} icon={Trash2} onClick={() => remove(row)} />
                </div>
              </div>
            )}
          </SortableList>
          <div className="mt-4">{add}</div>
        </>
      )}
      {editing !== null && <EditDialog {...props} row={editing === "new" ? null : editing} rows={rows} onClose={() => setEditing(null)} onSaved={reload} />}
    </>
  );
}

function EditDialog<T extends Row, D extends object>({ path, noun, row, rows, draft, form, payload, create, onClose, onSaved }: CollectionProps<T, D> & { row: T | null; rows: T[]; onClose: () => void; onSaved: () => void }) {
  const { values, set, error, saving, dirty, submit } = useForm(draft(row, rows));
  const confirm = useConfirm();
  const [progress, setProgress] = useState(0);

  const save = async () => {
    const body = payload ? payload(values) : values;
    const done = await submit(() => (row ? admin.patch(`${path}/${row.id}`, body) : create ? create(values, setProgress) : admin.post(path, body)), "Saved to the draft.");
    if (!done) return;
    onSaved();
    onClose();
  };
  const close = async () => {
    if (!dirty || (await confirm({ title: "Discard your changes?", action: "Discard" }))) onClose();
  };

  return (
    <Dialog open onClose={close} title={row ? `Edit ${noun}` : `Add ${noun}`}>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-col gap-6"
      >
        {form({ values, set, error, isNew: !row })}
        <div className="flex items-center justify-end gap-3 border-t border-gold/40 pt-5">
          {saving && progress > 0 && <p className="mr-auto text-sm">{Math.round(progress * 100)}% uploaded</p>}
          <Button variant="line" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" busy={saving}>
            Save draft
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
