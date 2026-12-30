import type { DraftText } from "./types";

/** Whichever language is filled in, English first. */
export const plain = (text: DraftText | undefined) => text?.en || text?.km || "";

const dateTime = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const when = (iso: string) => dateTime.format(new Date(iso));
export const day = (iso: string) => date.format(new Date(iso));

/** A venue wall-clock time such as 2027-12-04T07:00, shown as written. */
export const wallTime = (local: string) => dateTime.format(new Date(local));

export const fileSize = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
