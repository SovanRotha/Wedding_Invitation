"use client";

import { Ban, LogOut, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useState } from "react";
import { admin, messageOf } from "./api";
import { useConfirm, useToast } from "./feedback";
import { when } from "./format";
import { useForm, useResource } from "./hooks";
import { useCan, useUser } from "./session";
import type { Account, Role } from "./types";
import { Badge, Button, Card, DataTable, Dialog, Failed, IconButton, Loading, Select, TextField } from "./ui";

export const roleNames: Record<Role, string> = { super: "Super admin", owner: "Owner", editor: "Editor", coordinator: "Coordinator" };
const roleNotes: Record<Role, string> = {
  super: "controls everything, including other accounts",
  owner: "runs the website, its settings and team",
  editor: "website content and photographs",
  coordinator: "guests, replies and guestbook",
};

/** Accounts. Super admins also see sign-ins, and can suspend people or sign them out. */
export function People() {
  const me = useUser();
  const isSuper = useCan("system");
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, reload } = useResource<{ data: Account[] }>("/users");
  const [editing, setEditing] = useState<Account | "new" | null>(null);

  const act = async (change: () => Promise<unknown>, done: string, question?: Parameters<typeof confirm>[0]) => {
    if (question && !(await confirm(question))) return;
    try {
      await change();
      toast(done);
      void reload();
    } catch (e) {
      toast(messageOf(e), "error");
    }
  };
  const remove = (u: Account) =>
    act(() => admin.delete(`/users/${u.id}`), "Removed.", { title: `Remove ${u.name}?`, body: "They are signed out immediately and can no longer sign in.", action: "Remove person" });
  const suspend = (u: Account) =>
    act(() => admin.put(`/users/${u.id}/access`, { suspended: true }), `${u.name} is suspended.`, { title: `Suspend ${u.name}?`, body: "They are signed out immediately, and cannot sign in until you reactivate them. Their account is kept.", action: "Suspend" });
  const reactivate = (u: Account) => act(() => admin.put(`/users/${u.id}/access`, { suspended: false }), `${u.name} can sign in again.`);
  const signOut = (u: Account) =>
    act(() => admin.delete(`/users/${u.id}/sessions`), "Signed out everywhere.", { title: `Sign ${u.name} out everywhere?`, body: "Unsaved work on their devices is lost. They can sign in again.", action: "Sign out" });

  return (
    <Card
      title={isSuper ? "People" : "Team"}
      hint={isSuper ? "Every account that can open this dashboard. Owners cannot see or change super admins." : "Give family and planners their own sign-in, with only the access they need."}
      actions={<Button variant="line" icon={Plus} onClick={() => setEditing("new")}>Add person</Button>}
    >
      {!data ? (
        error ? <Failed message={error} retry={reload} /> : <Loading rows={2} />
      ) : (
        <DataTable
          caption={isSuper ? "People" : "Team"}
          rows={data.data}
          columns={[
            { header: "Name", cell: (u) => <span className="[overflow-wrap:anywhere]">{u.name}</span> },
            { header: "Email", cell: (u) => <span className="[overflow-wrap:anywhere]">{u.email}</span> },
            { header: "Role", cell: (u) => <span className="flex flex-wrap items-center gap-2">{roleNames[u.role]}{u.suspended && <Badge tone="red">Suspended</Badge>}</span> },
            ...(isSuper ? [{ header: "Last sign-in", cell: (u: Account) => (
              <span className="leading-snug">
                {u.last_login_at ? when(u.last_login_at) : "Never"}
                {!!u.devices && <span className="block text-sm text-ink/65">Signed in on {u.devices} {u.devices === 1 ? "device" : "devices"}</span>}
              </span>
            ) }] : []),
          ]}
          actions={(u) => (
            u.id === me.id ? <span className="px-3 text-sm text-ink/65">You</span> : (
              <>
                {isSuper && !!u.devices && <IconButton label={`Sign ${u.name} out everywhere`} icon={LogOut} onClick={() => signOut(u)} />}
                {isSuper && (u.suspended ? <IconButton label={`Reactivate ${u.name}`} icon={RotateCcw} onClick={() => reactivate(u)} /> : <IconButton label={`Suspend ${u.name}`} icon={Ban} onClick={() => suspend(u)} />)}
                <IconButton label={`Edit ${u.name}`} icon={Pencil} onClick={() => setEditing(u)} />
                <IconButton label={`Remove ${u.name}`} icon={Trash2} onClick={() => remove(u)} />
              </>
            )
          )}
        />
      )}
      {editing && <UserDialog user={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={reload} />}
    </Card>
  );
}

function UserDialog({ user, onClose, onSaved }: { user: Account | null; onClose: () => void; onSaved: () => void }) {
  const isSuper = useCan("system");
  const { values, set, error, saving, submit } = useForm({ name: user?.name ?? "", email: user?.email ?? "", role: user?.role ?? ("editor" as Role), password: "" });
  const save = async () => {
    if (await submit(() => (user ? admin.put(`/users/${user.id}`, values) : admin.post("/users", values)), "Saved.")) {
      onSaved();
      onClose();
    }
  };
  return (
    <Dialog open onClose={onClose} title={user ? "Edit person" : "Add person"}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); void save(); }} className="flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" value={values.name} error={error("name")} onChange={(e) => set({ name: e.target.value })} />
          <TextField label="Email" type="email" value={values.email} error={error("email")} onChange={(e) => set({ email: e.target.value.toLowerCase() })} />
        </div>
        <Select label="Role" value={values.role} error={error("role")} onChange={(e) => set({ role: e.target.value as Role })}>
          {(Object.keys(roleNames) as Role[]).filter((role) => role !== "super" || isSuper).map((role) => <option key={role} value={role}>{roleNames[role]}: {roleNotes[role]}</option>)}
        </Select>
        <TextField label={user ? "New password" : "Password"} type="password" autoComplete="new-password" hint={user ? "Leave empty to keep the current one." : "At least 10 characters. Pass it on privately."} value={values.password} error={error("password")} onChange={(e) => set({ password: e.target.value })} />
        <div className="flex justify-end gap-3 border-t border-gold/40 pt-5">
          <Button variant="line" onClick={onClose}>Cancel</Button>
          <Button type="submit" busy={saving}>Save person</Button>
        </div>
      </form>
    </Dialog>
  );
}
