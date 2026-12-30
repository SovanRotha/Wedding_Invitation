"use client";

import { ExternalLink, Eye, Lock, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Divider } from "@/components/ornaments/Ornaments";
import { admin, messageOf, SAVED } from "./api";
import { FeedbackProvider, useToast } from "./feedback";
import { when } from "./format";
import { modules } from "./modules";
import { roleNames } from "./People";
import { SessionProvider, useCan, useUser } from "./session";
import type { Publication, User } from "./types";
import { Button, buttonClass, IconButton } from "./ui";

export function Shell({ user, children }: { user: User; children: ReactNode }) {
  return (
    <SessionProvider user={user}>
      <FeedbackProvider>
        <Frame>{children}</Frame>
      </FeedbackProvider>
    </SessionProvider>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const path = usePathname();
  const user = useUser();
  const drawer = useRef<HTMLDialogElement>(null);
  const module = modules.find((m) => m.href === path);
  const allowed = !module?.needs || user.abilities.includes(module.needs);
  useEffect(() => drawer.current?.close(), [path]);

  return (
    <div className="min-h-svh bg-ivory lg:grid lg:grid-cols-[17.5rem_1fr]">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-svh overflow-y-auto border-r border-gold/40 bg-white lg:block">
        <Sidebar />
      </aside>
      <dialog ref={drawer} aria-label="Menu" className="h-dvh w-72 overflow-y-auto bg-white text-ink shadow-paper backdrop:!bg-ink/50" onClick={(e) => e.target === e.currentTarget && drawer.current?.close()}>
        <IconButton label="Close menu" icon={X} onClick={() => drawer.current?.close()} className="!absolute right-2 top-2" />
        <Sidebar />
      </dialog>

      <div className="min-w-0">
        <div className="sticky top-0 z-20 flex min-h-16 items-center gap-3 border-b border-gold/40 bg-ivory/95 px-2 sm:px-8 lg:px-10">
          <IconButton label="Open menu" icon={Menu} onClick={() => drawer.current?.showModal()} className="lg:hidden" />
          <PublishBar />
        </div>
        {user.locked && (
          <p role="status" className="flex items-center justify-center gap-2.5 bg-[#8a3224] px-4 py-2 text-center text-[0.9375rem] leading-snug text-white">
            <Lock className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            {user.role === "super" ? "The dashboard is locked. Only super admins can make changes." : "The dashboard is locked for now. You can look around, but changes will not be saved."}
          </p>
        )}
        <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 outline-none sm:px-8 lg:px-10 lg:py-10">
          {allowed ? children : <p className="font-display text-2xl">Your account does not include {module?.label}.</p>}
        </main>
      </div>
    </div>
  );
}

function Sidebar() {
  const user = useUser();
  const path = usePathname();
  const toast = useToast();
  const signOut = async () => {
    try {
      await admin.post("/logout");
      location.assign("/admin/login");
    } catch (error) {
      toast(messageOf(error), "error");
    }
  };

  return (
    <div className="flex min-h-full flex-col px-4 pb-4 pt-8">
      <Link href="/admin" className="text-center">
        <span className="names block text-bronze [--names:2.25rem]">Our Wedding</span>
        <Divider className="mx-auto mt-1 !w-44" />
      </Link>
      <nav aria-label="Dashboard" className="mt-6">
        <ul>
          {modules
            .filter((m) => !m.needs || user.abilities.includes(m.needs))
            .map(({ href, label, icon: Icon }) => {
              const active = path === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-11 items-center gap-3.5 border-l-2 px-4 text-base transition-colors ${active ? "border-gold-dark bg-gold/15 text-ink" : "border-transparent text-ink/80 hover:bg-gold/10"}`}
                  >
                    <Icon className="size-[1.15rem] shrink-0 text-bronze" strokeWidth={1.4} aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-gold/40 pt-4">
        <div className="min-w-0 pl-2 leading-snug">
          <p className="truncate font-display text-lg">{user.name}</p>
          <p className="text-sm text-ink/65">{roleNames[user.role]}</p>
        </div>
        <IconButton label="Sign out" icon={LogOut} onClick={signOut} />
      </div>
    </div>
  );
}

/** Whether guests see the latest edits, and the button that makes it so. */
function PublishBar() {
  const canPublish = useCan("content");
  const toast = useToast();
  const [status, setStatus] = useState<Publication | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(() => {
    admin.get<{ data: Publication }>("/publication").then(({ data }) => setStatus(data)).catch(() => {});
  }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const soon = () => {
      clearTimeout(timer);
      timer = setTimeout(refresh, 250);
    };
    refresh();
    addEventListener(SAVED, soon);
    return () => {
      clearTimeout(timer);
      removeEventListener(SAVED, soon);
    };
  }, [refresh]);

  const publish = async () => {
    setBusy(true);
    try {
      setStatus((await admin.post<{ data: Publication }>("/publication")).data);
      toast("Published. Guests now see your latest changes.");
    } catch (error) {
      toast(messageOf(error), "error");
    } finally {
      setBusy(false);
    }
  };

  const text = !status
    ? ""
    : !status.online
      ? "Website is offline"
      : status.dirty
        ? "Unpublished changes"
        : status.publishedAt
          ? `Published ${when(status.publishedAt)}`
          : "Not published yet";
  return (
    <>
      <p role="status" className="mr-auto flex min-w-0 items-center gap-2.5 text-[0.9375rem] leading-tight text-ink/75">
        {status && <span aria-hidden="true" className={`size-2 shrink-0 rotate-45 ${!status.online ? "bg-[#8a3224]" : status.dirty ? "border border-gold-dark" : "bg-gold-dark"}`} />}
        {text}
      </p>
      <a href="/" target="_blank" rel="noreferrer" className={`${buttonClass("quiet")} !px-3 max-md:hidden`}>
        <ExternalLink className="size-4" strokeWidth={1.5} aria-hidden="true" />
        View website
      </a>
      {canPublish && (
        <>
          <Link href="/admin/preview" aria-label="Preview draft" className={`${buttonClass("quiet")} !px-3`}>
            <Eye className="size-4" strokeWidth={1.5} aria-hidden="true" />
            <span className="max-sm:hidden">Preview</span>
          </Link>
          <Button onClick={publish} busy={busy} disabled={!status?.dirty}>
            Publish
          </Button>
        </>
      )}
    </>
  );
}
