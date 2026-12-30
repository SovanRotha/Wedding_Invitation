"use client";

import type { ReactNode } from "react";
import { admin, messageOf } from "./api";
import { useToast } from "./feedback";
import { useResource } from "./hooks";
import type { SettingsRow } from "./types";
import { Card, Failed, Loading } from "./ui";

/** Settings that act the moment they change. */
export function LiveSwitches({ title, hint, children }: { title: string; hint?: string; children: (settings: SettingsRow, change: (next: Partial<SettingsRow>) => Promise<void>) => ReactNode }) {
  const toast = useToast();
  const { data, error, reload, setData } = useResource<{ data: SettingsRow }>("/settings");
  const change = async (next: Partial<SettingsRow>) => {
    setData((d) => ({ data: { ...d.data, ...next } }));
    try {
      await admin.patch("/settings", next);
      toast("Saved. This is live now.");
    } catch (e) {
      toast(messageOf(e), "error");
      void reload();
    }
  };
  return (
    <Card title={title} hint={hint}>
      {data ? children(data.data, change) : error ? <Failed message={error} retry={reload} /> : <Loading rows={1} />}
    </Card>
  );
}
