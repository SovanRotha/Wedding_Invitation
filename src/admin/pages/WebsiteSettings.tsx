"use client";

import { useState } from "react";
import { admin } from "../api";
import { useConfirm } from "../feedback";
import { useForm } from "../hooks";
import { LiveSwitches } from "../LiveSwitches";
import { People } from "../People";
import { useCan, useUser } from "../session";
import type { DraftText, SettingsRow } from "../types";
import { BilingualField, Button, Card, PageHeader, TextField, Toggle } from "../ui";

export function WebsiteSettings() {
  const isOwner = useCan("settings");
  // Super admins look after accounts on their own page.
  const isSuper = useCan("system");
  return (
    <>
      <PageHeader title="Website Settings" intro={isOwner ? "Who can see the website, and who can change it." : "Your account."} />
      {isOwner && <Visibility />}
      {isOwner && !isSuper && <People />}
      <Account />
    </>
  );
}

function Visibility() {
  const confirm = useConfirm();
  return (
    <LiveSwitches title="Public website" hint="These take effect at once.">
      {(settings, change) => (
        <div className="flex flex-col gap-6">
          <Toggle
            label={settings.is_online ? "The website is online" : "The website is offline"}
            hint="Offline, guests see only the message below, and cannot reply or sign the guestbook."
            checked={settings.is_online}
            onChange={async (is_online) => {
              if (is_online || (await confirm({ title: "Take the website offline?", body: "Every invitation link will show your message until you switch it back on.", action: "Take offline" }))) void change({ is_online });
            }}
          />
          <OfflineMessage settings={settings} change={change} />
        </div>
      )}
    </LiveSwitches>
  );
}

function OfflineMessage({ settings, change }: { settings: SettingsRow; change: (next: Partial<SettingsRow>) => Promise<void> }) {
  const [message, setMessage] = useState<DraftText>(settings.offline_message);
  const [dirty, setDirty] = useState(false);
  return (
    <div>
      <BilingualField label="Message while offline" rows={2} maxLength={400} value={message} onChange={(value) => { setMessage(value); setDirty(true); }} />
      <div className="mt-3 flex justify-end">
        <Button variant="line" disabled={!dirty} onClick={() => { setDirty(false); void change({ offline_message: message }); }}>Save message</Button>
      </div>
    </div>
  );
}

function Account() {
  const user = useUser();
  const empty = { current_password: "", password: "", password_confirmation: "" };
  const { values, set, error, saving, dirty, submit } = useForm({ name: user.name, email: user.email, ...empty });
  const save = async () => {
    if (await submit(() => admin.put("/me", values), "Your account is updated.")) location.reload();
  };
  return (
    <Card title="Your account">
      <form noValidate onSubmit={(e) => { e.preventDefault(); void save(); }} className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" autoComplete="name" value={values.name} error={error("name")} onChange={(e) => set({ name: e.target.value })} />
        <TextField label="Email" type="email" autoComplete="username" value={values.email} error={error("email")} onChange={(e) => set({ email: e.target.value.toLowerCase() })} />
        <TextField label="New password" type="password" autoComplete="new-password" hint="Leave empty to keep the current one. Changing it signs out your other devices." value={values.password} error={error("password")} onChange={(e) => set({ password: e.target.value })} />
        <TextField label="New password again" type="password" autoComplete="new-password" value={values.password_confirmation} onChange={(e) => set({ password_confirmation: e.target.value })} />
        <TextField label="Current password" type="password" autoComplete="current-password" hint="Needed for any change here." value={values.current_password} error={error("current_password")} onChange={(e) => set({ current_password: e.target.value })} />
        <div className="flex items-end justify-end">
          <Button type="submit" busy={saving} disabled={!dirty || !values.current_password}>Update account</Button>
        </div>
      </form>
    </Card>
  );
}
