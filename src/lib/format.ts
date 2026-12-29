import type { Locale } from "./types";

const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const KM_DAYS = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const KM_MONTHS = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];

/** Writes digits in the reader's numerals (Khmer has its own). */
export function digits(value: string | number, locale: Locale): string {
  const text = String(value);
  return locale === "km" ? text.replace(/\d/g, (d) => String.fromCharCode(0x17e0 + Number(d))) : text;
}

/**
 * Reads the wall-clock parts straight from the ISO string, so every guest sees
 * the venue's local date and time whatever time zone their phone is in.
 */
function wallClock(iso: string) {
  const [, y, mo, d, h, mi] = iso.match(/^(\d+)-(\d+)-(\d+)T(\d+):(\d+)/)!.map(Number);
  return { y, mo, d, h, mi, weekday: new Date(Date.UTC(y, mo - 1, d)).getUTCDay() };
}

export function formatDate(iso: string, locale: Locale): string {
  const { y, mo, d, weekday } = wallClock(iso);
  return locale === "km"
    ? digits(`ថ្ងៃ${KM_DAYS[weekday]} ទី${d} ខែ${KM_MONTHS[mo - 1]} ឆ្នាំ${y}`, locale)
    : `${EN_DAYS[weekday]}, ${d} ${EN_MONTHS[mo - 1]} ${y}`;
}

export function formatShortDate(iso: string, locale: Locale): string {
  const { y, mo, d } = wallClock(iso);
  return locale === "km" ? digits(`${d} ${KM_MONTHS[mo - 1]} ${y}`, locale) : `${d} ${EN_MONTHS[mo - 1]} ${y}`;
}

export function formatTime(iso: string, locale: Locale): string {
  const { h, mi } = wallClock(iso);
  const clock = `${h % 12 || 12}:${String(mi).padStart(2, "0")}`;
  if (locale === "en") return `${clock} ${h < 12 ? "am" : "pm"}`;
  const period = h < 12 ? "ព្រឹក" : h < 17 ? "រសៀល" : "ល្ងាច";
  return `ម៉ោង ${digits(clock, locale)} ${period}`;
}
