"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Frame } from "@/components/ornaments/Ornaments";
import { Pearls, Satin, Spray, WaxSeal } from "@/components/ornaments/Botanicals";
import { Button } from "@/components/ui/Button";
import { Field, FieldError, invalid } from "@/components/ui/Field";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useLanguage } from "@/i18n/LanguageProvider";
import { fill, ui as defaultUi } from "@/i18n/ui";
import { useSite, useUi, useWedding, useTemplate } from "@/site/SiteProvider";
import { api } from "@/lib/api";
import { digits, formatShortDate } from "@/lib/format";
import { settle, silk } from "@/lib/motion";
import { readStored, writeStored } from "@/lib/storage";
import { useSlow } from "@/lib/useSlow";
import type { Diet, RsvpInput, Text } from "@/lib/types";

const diets = Object.keys(defaultUi.diets) as Diet[];

type Draft = Omit<RsvpInput, "attending"> & { attending: boolean | null };
type Errors = Partial<Record<"name" | "phone" | "attending", Text>>;
type Status = "editing" | "sending" | "failed" | "sent";

interface RsvpProps {
  guestSlug: string | null;
  guestName: string | null;
  seats: number | null;
}

function validate(draft: Draft, ui: typeof defaultUi): Errors {
  const errors: Errors = {};
  if (draft.name.trim().length < 2) errors.name = ui.form.nameError;
  if (!/^\+?[\d\s().-]+$/.test(draft.phone.trim()) || draft.phone.replace(/\D/g, "").length < 8) errors.phone = ui.form.phoneError;
  if (draft.attending === null) errors.attending = ui.form.attendingError;
  return errors;
}

export function Rsvp({ guestSlug, guestName, seats }: RsvpProps) {
  const { t, locale } = useLanguage();
  const { dark } = useTemplate();
  const ui = useUi();
  const { replyBy } = useWedding();
  const { preview, settings } = useSite();
  const maxParty = seats ?? settings.openInviteSeats;
  const storageKey = `wedding.rsvp.${guestSlug ?? "open"}`;
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<Status>("editing");
  const slow = useSlow(status === "sending");
  const [errors, setErrors] = useState<Errors>({});
  const [draft, setDraft] = useState<Draft>({
    guestSlug,
    name: guestName ?? "",
    phone: "",
    attending: null,
    partySize: 1,
    diets: [],
    dietNote: "",
    message: "",
  });

  // A guest who already replied from this phone sees their confirmation again.
  useEffect(() => {
    const saved = readStored<RsvpInput>(storageKey);
    if (saved) {
      setDraft(saved);
      setStatus("sent");
    }
  }, [storageKey]);

  const set = (change: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...change }));
    setErrors((e) => {
      const next = { ...e };
      for (const key of Object.keys(change)) delete next[key as keyof Errors];
      return next;
    });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    const found = validate(draft, ui);
    setErrors(found);
    const first = (["name", "phone", "attending"] as const).find((key) => found[key]);
    if (first) {
      form.current?.querySelector<HTMLElement>(first === "attending" ? "#rsvp-yes" : `#rsvp-${first}`)?.focus();
      return;
    }
    const attending = draft.attending === true;
    const reply: RsvpInput = {
      ...draft,
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      attending,
      partySize: attending ? draft.partySize : 0,
      diets: attending ? draft.diets : [],
      dietNote: attending ? draft.dietNote.trim() : "",
      message: draft.message.trim(),
    };
    setStatus("sending");
    try {
      if (!preview) {
        await api.submitRsvp(reply);
        writeStored(storageKey, reply);
      }
      setDraft(reply);
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <section id="rsvp" aria-labelledby="rsvp-title" className="relative overflow-hidden bg-cream py-20 sm:py-28">
      <Satin />
      <Spray corner="bl" className="-bottom-20 -left-24 hidden w-[26rem] lg:block" />
      <Pearls className="right-[6%] top-[30%] hidden w-56 lg:block" />
      <div className={`gutter relative ${dark ? "on-dark" : ""}`}>
        <SectionHeading id="rsvp-title" title={t(ui.rsvpTitle)} intro={settings.rsvpOpen && replyBy ? fill(t(ui.rsvpIntro), { date: formatShortDate(replyBy, locale) }) : undefined} />
      </div>
      <Reveal className="relative mx-4 mt-14 max-w-2xl bg-white shadow-paper sm:mx-auto sm:w-[calc(100%-4rem)]">
        <Frame className="inset-3 sm:inset-4" />
        <AnimatePresence mode="wait" initial={false}>
          {status === "sent" ? (
            <Confirmation
              key="sent"
              name={draft.name}
              attending={draft.attending === true}
              onChange={settings.rsvpOpen ? () => {
                set({ partySize: Math.max(1, draft.partySize) });
                setStatus("editing");
              } : undefined}
            />
          ) : !settings.rsvpOpen ? (
            <p key="closed" className="relative px-9 py-24 text-center font-display text-2xl leading-relaxed sm:px-20">
              {t(ui.rsvpClosed)}
            </p>
          ) : (
            <motion.form
              key="form"
              ref={form}
              noValidate
              onSubmit={submit}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={settle(0.6)}
              className="relative flex flex-col gap-8 px-9 py-16 sm:px-20 sm:py-24"
            >
              <Field id="rsvp-name" label={t(ui.form.name)} error={errors.name && t(errors.name)}>
                <input id="rsvp-name" className="field" autoComplete="name" maxLength={120} value={draft.name} onChange={(e) => set({ name: e.target.value })} {...invalid("rsvp-name", errors.name && t(errors.name))} />
              </Field>
              <Field id="rsvp-phone" label={t(ui.form.phone)} error={errors.phone && t(errors.phone)}>
                <input id="rsvp-phone" className="field" type="tel" autoComplete="tel" maxLength={30} value={draft.phone} onChange={(e) => set({ phone: e.target.value })} {...invalid("rsvp-phone", errors.phone && t(errors.phone))} />
              </Field>

              <fieldset {...invalid("rsvp-attending", errors.attending && t(errors.attending))}>
                <legend className="font-display text-xl">{t(ui.form.attending)}</legend>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {([true, false] as const).map((value) => (
                    <label
                      key={String(value)}
                      className="flex min-h-14 cursor-pointer items-center justify-center border border-gold/60 px-3 py-2 text-center font-display text-xl leading-snug transition-colors duration-300 hover:border-gold-dark has-checked:border-gold-dark has-checked:bg-gold/25 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-dark"
                    >
                      <input id={value ? "rsvp-yes" : "rsvp-no"} type="radio" name="attending" className="sr-only" checked={draft.attending === value} onChange={() => set({ attending: value })} />
                      {t(value ? ui.form.yes : ui.form.no)}
                    </label>
                  ))}
                </div>
                <FieldError id="rsvp-attending" error={errors.attending && t(errors.attending)} />
              </fieldset>

              <AnimatePresence initial={false}>
                {draft.attending && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={settle(0.7)} className="-my-4 overflow-hidden">
                    <div className="flex flex-col gap-8 py-4">
                      <div role="group" aria-labelledby="rsvp-party" className="flex flex-wrap items-center justify-between gap-3">
                        <span id="rsvp-party" className="font-display text-xl">
                          {t(ui.form.party)}
                        </span>
                        <div className="flex items-center">
                          <Step label={t(ui.form.fewer)} disabled={draft.partySize <= 1} onClick={() => set({ partySize: draft.partySize - 1 })} icon={Minus} />
                          <output aria-live="polite" className="w-14 text-center font-display text-3xl lining-nums">
                            {digits(draft.partySize, locale)}
                          </output>
                          <Step label={t(ui.form.more)} disabled={draft.partySize >= maxParty} onClick={() => set({ partySize: draft.partySize + 1 })} icon={Plus} />
                        </div>
                      </div>
                      <fieldset>
                        <legend className="font-display text-xl">{t(ui.form.diet)}</legend>
                        <div className="mt-3 flex flex-wrap gap-2.5 p-0.5">
                          {diets.map((diet) => (
                            <label
                              key={diet}
                              className="flex min-h-11 cursor-pointer items-center border border-gold/60 px-4 text-base transition-colors duration-300 hover:border-gold-dark has-checked:border-gold-dark has-checked:bg-gold/25 has-focus-visible:outline-2 has-focus-visible:outline-gold-dark"
                            >
                              <input
                                type="checkbox"
                                className="sr-only"
                                checked={draft.diets.includes(diet)}
                                onChange={(e) => set({ diets: e.target.checked ? [...draft.diets, diet] : draft.diets.filter((d) => d !== diet) })}
                              />
                              {t(ui.diets[diet])}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      <Field id="rsvp-diet-note" label={t(ui.form.dietNote)}>
                        <input id="rsvp-diet-note" className="field" maxLength={200} value={draft.dietNote} onChange={(e) => set({ dietNote: e.target.value })} />
                      </Field>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Field id="rsvp-message" label={t(ui.form.message)}>
                <textarea id="rsvp-message" className="field resize-none" rows={3} maxLength={600} value={draft.message} onChange={(e) => set({ message: e.target.value })} />
              </Field>

              <div className="flex flex-col items-center gap-4 text-center">
                <Button type="submit" disabled={status === "sending"} className="w-full sm:w-auto sm:min-w-64">
                  {t(status === "sending" ? ui.form.sending : ui.form.send)}
                </Button>
                <p role="status" className="max-w-sm text-base leading-snug empty:hidden">{slow && t(ui.form.slow)}</p>
                <p role="alert" className="max-w-sm text-base leading-snug text-[#8a3224] empty:hidden">
                  {status === "failed" && t(ui.form.failed)}
                </p>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
        <Spray corner="tr" className="-right-9 -top-14 w-36 sm:-right-16 sm:-top-20 sm:w-60" />
      </Reveal>
    </section>
  );
}

function Step({ label, disabled, onClick, icon: Icon }: { label: string; disabled: boolean; onClick: () => void; icon: typeof Plus }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className="grid size-11 place-items-center rounded-full border border-gold-dark/70 transition-colors hover:bg-gold/20 disabled:cursor-default disabled:opacity-35">
      <Icon className="size-4" strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}

const petals = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const reach = i % 2 ? 150 : 108;
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach, turn: (angle * 180) / Math.PI + 90, tint: i % 2 ? "var(--petal-1)" : "var(--petal-3)" };
});

/** The reply is sealed: petals open outward as the wax is pressed. */
function Confirmation({ name, attending, onChange }: { name: string; attending: boolean; onChange?: () => void }) {
  const { t } = useLanguage();
  const ui = useUi();
  return (
    <motion.div role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={settle(0.6)} className="relative flex flex-col items-center px-9 py-24 text-center sm:px-20">
      <div className="relative">
        {petals.map((p, i) => (
          <motion.svg
            key={i}
            viewBox="0 0 20 24"
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -ml-2 -mt-2.5 w-4"
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: p.turn }}
            animate={{ x: p.x, y: p.y, opacity: [0, 1, 1, 0], scale: 1, rotate: p.turn + 50 }}
            transition={{ duration: 2.6, delay: 0.45 + i * 0.02, ease: silk }}
          >
            <path d="M10 23C2 18-1 9 4 3c2-3 5-2 6 0 1-2 5-3 7 1 4 6 0 15-7 19Z" style={{ fill: p.tint }} />
          </motion.svg>
        ))}
        <motion.div initial={{ scale: 1.9, opacity: 0, rotate: -14 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: silk }}>
          <WaxSeal className="relative w-40" />
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={settle(1, 0.7)} className="mt-9">
        <h3 className="text-4xl leading-tight sm:text-5xl lang-h3">{fill(t(ui.thankYou), { name })}</h3>
        <p className="mx-auto mt-4 max-w-sm font-display text-xl leading-relaxed">{t(attending ? ui.acceptedBody : ui.declinedBody)}</p>
        {onChange && (
          <button type="button" onClick={onChange} className="mt-6 min-h-11 border-b border-gold text-base transition-colors hover:border-ink">
            {t(ui.changeReply)}
          </button>
        )}
      </motion.div>
    </motion.div>
  );
}
