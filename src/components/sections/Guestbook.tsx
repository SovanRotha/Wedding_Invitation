"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field, invalid } from "@/components/ui/Field";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useSite, useUi } from "@/site/SiteProvider";
import { api } from "@/lib/api";
import { settle } from "@/lib/motion";
import { useSlow } from "@/lib/useSlow";
import type { Text, Wish } from "@/lib/types";

const PAGE = 6;

export function Guestbook({ guestName }: { guestName: string | null }) {
  const { t } = useLanguage();
  const ui = useUi();
  const { settings } = useSite();
  const [wishes, setWishes] = useState<Wish[] | "loading" | "failed">("loading");
  const [shown, setShown] = useState(PAGE);

  const load = useCallback(async () => {
    setWishes("loading");
    try {
      setWishes(await api.listWishes());
    } catch {
      setWishes("failed");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section id="guestbook" aria-labelledby="guestbook-title" className="py-20 sm:py-28">
      <div className="gutter">
        <SectionHeading id="guestbook-title" title={t(ui.guestbookTitle)} intro={t(ui.guestbookIntro)} />
      </div>
      <div className="mx-auto mt-14 grid max-w-7xl gap-14 px-6 sm:px-10 lg:mt-20 lg:grid-cols-[4fr_8fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          {settings.guestbookOpen ? (
            <WishForm
              guestName={guestName}
              onAdded={(wish) => {
                setWishes((current) => (Array.isArray(current) ? [wish, ...current] : [wish]));
                setShown((n) => n + 1);
              }}
            />
          ) : (
            <p className="font-display text-2xl italic">{t(ui.guestbookClosed)}</p>
          )}
        </Reveal>

        {wishes === "loading" ? (
          <div role="status" aria-label={t(ui.loadingWishes)} className="gap-6 sm:columns-2">
            {[11, 15, 13, 10].map((h) => (
              <div key={h} className="mb-6 animate-shimmer break-inside-avoid bg-cream" style={{ height: `${h}rem` }} />
            ))}
          </div>
        ) : wishes === "failed" ? (
          <div className="self-center text-center">
            <p className="font-display text-2xl">{t(ui.wishesFailed)}</p>
            <Button variant="line" className="mt-6" onClick={load}>
              {t(ui.retry)}
            </Button>
          </div>
        ) : wishes.length === 0 ? (
          <p className="mx-auto max-w-sm self-center text-center font-display text-2xl italic">{t(ui.wishesEmpty)}</p>
        ) : (
          <div>
            <ul className="gap-6 sm:columns-2">
              <AnimatePresence initial={false}>
                {wishes.slice(0, shown).map((wish) => (
                  <motion.li
                    key={wish.id}
                    initial={{ opacity: 0, y: -16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={settle(0.9)}
                    className="mb-6 break-inside-avoid bg-white p-2 shadow-paper"
                  >
                    <figure className="border border-gold/45 px-6 py-8 text-center">
                      <blockquote className="whitespace-pre-line font-display text-[1.375rem] leading-snug [overflow-wrap:anywhere] lang-wish">{wish.message}</blockquote>
                      <figcaption className="names mt-5 [--names:2rem] text-bronze [overflow-wrap:anywhere]">{wish.name}</figcaption>
                    </figure>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {shown < wishes.length && (
              <div className="mt-4 text-center">
                <Button variant="line" onClick={() => setShown((n) => n + PAGE)}>
                  {t(ui.moreWishes)}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

function WishForm({ guestName, onAdded }: { guestName: string | null; onAdded: (wish: Wish) => void }) {
  const { t } = useLanguage();
  const ui = useUi();
  const { preview } = useSite();
  const [name, setName] = useState(guestName ?? "");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: Text; message?: Text }>({});
  const [status, setStatus] = useState<"idle" | "sending" | "saved" | "pending" | "failed">("idle");
  const slow = useSlow(status === "sending");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    const found = {
      name: name.trim() ? undefined : ui.form.nameError,
      message: message.trim() ? undefined : ui.form.messageError,
    };
    setErrors(found);
    if (found.name || found.message) {
      document.getElementById(found.name ? "wish-name" : "wish-message")?.focus();
      return;
    }
    setStatus("sending");
    try {
      const input = { name: name.trim(), message: message.trim() };
      const wish = preview ? { ...input, id: `preview-${Date.now()}`, createdAt: new Date().toISOString(), approved: true } : await api.createWish(input);
      if (wish.approved) onAdded(wish);
      setMessage("");
      setStatus(wish.approved ? "saved" : "pending");
    } catch {
      setStatus("failed");
    }
  };

  const nameError = errors.name && t(errors.name);
  const messageError = errors.message && t(errors.message);
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-7">
      <Field id="wish-name" label={t(ui.yourName)} error={nameError}>
        <input
          id="wish-name"
          className="field"
          autoComplete="name"
          maxLength={80}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setErrors((x) => ({ ...x, name: undefined }));
          }}
          {...invalid("wish-name", nameError)}
        />
      </Field>
      <Field id="wish-message" label={t(ui.yourWish)} error={messageError}>
        <textarea
          id="wish-message"
          className="field resize-none"
          rows={4}
          maxLength={400}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setErrors((x) => ({ ...x, message: undefined }));
            if (status !== "sending") setStatus("idle");
          }}
          {...invalid("wish-message", messageError)}
        />
      </Field>
      <Button type="submit" disabled={status === "sending"}>
        {t(status === "sending" ? ui.form.sending : ui.signBook)}
      </Button>
      <p role="status" className="min-h-7 text-center text-base">
        {slow && t(ui.form.slow)}
        {status === "saved" && t(ui.wishSaved)}
        {status === "pending" && t(ui.wishPending)}
        {status === "failed" && t(ui.wishFailed)}
      </p>
    </form>
  );
}
