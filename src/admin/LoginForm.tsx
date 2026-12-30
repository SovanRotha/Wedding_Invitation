"use client";

import { useState, type FormEvent } from "react";
import { Divider, Frame } from "@/components/ornaments/Ornaments";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { useSlow } from "@/lib/useSlow";
import { admin, messageOf } from "./api";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const slow = useSlow(busy);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      // Browsers without Sec-Fetch-Site need the CSRF cookie first. Any answer sets it, even "not signed in".
      if (!document.cookie.includes("XSRF-TOKEN")) await admin.get("/me").catch(() => {});
      await admin.post("/login", { email: form.get("email"), password: form.get("password"), remember: form.has("remember") });
      location.assign("/admin");
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };

  return (
    <main className="paper grid min-h-svh place-items-center bg-cream px-4 py-10">
      <div className="relative w-full max-w-lg bg-white shadow-paper">
        <Frame className="inset-3 sm:inset-4" />
        <form onSubmit={submit} className="relative flex flex-col gap-7 px-10 py-20 sm:px-20">
          <div className="text-center">
            <h1 className="names text-bronze [--names:3.25rem]">Our Wedding</h1>
            <Divider className="mx-auto mt-2" />
            <p className="mt-4 font-display text-xl">Sign in to manage the invitation</p>
          </div>
          <Field id="email" label="Email">
            <input id="email" name="email" type="email" autoComplete="username" required className="field" />
          </Field>
          <Field id="password" label="Password">
            <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
          </Field>
          <label className="flex min-h-11 cursor-pointer items-center gap-3">
            <input name="remember" type="checkbox" className="size-4 accent-[var(--color-gold-dark)]" />
            Keep me signed in on this device
          </label>
          <Button type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>
          <p role="status" className="text-center leading-snug empty:hidden">{slow && "The server is waking up. This can take up to a minute."}</p>
          <p role="alert" className="text-center leading-snug text-[#8a3224] empty:hidden">
            {error}
          </p>
        </form>
      </div>
    </main>
  );
}
