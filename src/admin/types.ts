import type { Appearance as SiteAppearance, Diet, Locale, SectionKey, Text } from "@/lib/types";

/** Rows as the admin API returns them: database columns, in snake_case. */

export type Ability = "content" | "guests" | "settings" | "system";
export type Role = "super" | "owner" | "editor" | "coordinator";

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  abilities: Ability[];
  /** A super admin has the dashboard locked against changes. */
  locked: boolean;
}

/** An account in a list. The last two are sent to super admins only. */
export interface Account extends Pick<User, "id" | "name" | "email" | "role"> {
  suspended: boolean;
  last_login_at?: string | null;
  devices?: number;
}

export interface SystemData {
  locked: boolean;
  permissions: Record<Exclude<Role, "super">, Ability[]>;
  status: { photos: number; photosSize: number; storage: string; databaseSize: number; guests: number; replies: number; debug: boolean };
}

export interface ActivityRow {
  id: number;
  user_id: number | null;
  user_name: string;
  action: string;
  detail: string;
  ip: string | null;
  created_at: string;
}

export interface VersionRow {
  id: number;
  live: boolean;
  by: string | null;
  at: string;
  template: string;
  groom: DraftText;
  bride: DraftText;
}

export type MediaCategory = "hero" | "bride" | "groom" | "couple" | "story" | "gallery" | "venue" | "decoration" | "other";

export interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Media {
  id: number;
  category: MediaCategory;
  filename: string;
  url: string;
  crop: Crop | null;
  size: number;
  width: number;
  height: number;
  color: string;
  alt: Partial<Text>;
  focus_x: number;
  focus_y: number;
}

export interface MediaDetails extends Media {
  original_url: string;
  usages: string[];
}

/** Copy as stored: either language may be missing. */
export type DraftText = { en: string | null; km: string | null } | null;

export interface Row {
  id: number;
  is_published?: boolean;
  is_active?: boolean;
}

export interface EventRow extends Row {
  title: DraftText;
  starts_at: string;
  ends_at: string;
  venue_id: number | null;
  hall: DraftText;
  note: DraftText;
}

export interface VenueRow extends Row {
  name: DraftText;
  hall: DraftText;
  city: DraftText;
  address: DraftText;
  map_query: string | null;
  maps_url: string | null;
  photos: Media[];
}

export interface ScheduleRow extends Row {
  starts_at: string;
  title: DraftText;
  note: DraftText;
}

export interface ChapterRow extends Row {
  date_label: DraftText;
  title: DraftText;
  body: DraftText;
  media: Media | null;
}

export interface GalleryRow extends Row {
  media_id: number;
  media: Media;
}

export interface GiftRow extends Row {
  bank: string;
  holder: string;
  number: string;
  currency: string;
}

export interface TrackRow extends Row {
  title: DraftText;
  kind: "youtube" | "file";
  youtube_id: string | null;
  url: string | null;
}

export interface PersonRow {
  name: DraftText;
  initial: string;
  parents: DraftText;
  introduction: DraftText;
  photo: Media | null;
}

export interface WeddingData {
  wedding: {
    date: string | null;
    timezone: string;
    reply_by: string | null;
    subtitle: DraftText;
    dress_code: { title?: DraftText; note?: DraftText; swatches?: { hex: string; name: DraftText }[] } | null;
    additional_info: DraftText;
    hero: Media | null;
    closing: Media | null;
    share: Media | null;
  };
  people: Partial<Record<"groom" | "bride", PersonRow>>;
}

export interface SectionRow {
  key: SectionKey;
  is_visible: boolean;
}

export type AppearanceRow = Omit<SiteAppearance, "background"> & { background_media_id: number | null; background?: Media | null };

export interface SettingsRow {
  is_online: boolean;
  offline_message: DraftText;
  rsvp_open: boolean;
  guestbook_open: boolean;
  wishes_need_approval: boolean;
  open_invite_seats: number;
  languages: Locale[];
  default_language: Locale;
}

export interface RsvpRow {
  id: number;
  guest_id: number | null;
  guest: { id: number; name: DraftText; slug: string; seats: number } | null;
  name: string;
  phone: string;
  attending: boolean;
  party_size: number;
  diets: Diet[];
  diet_note: string;
  message: string;
  created_at: string;
  updated_at: string;
}

export interface GuestRow {
  id: number;
  slug: string;
  name: DraftText;
  phone: string | null;
  side: "groom" | "bride" | "both";
  seats: number;
  notes: string | null;
  invited_at: string | null;
  visits_count?: number;
  rsvp: RsvpRow | null;
}

export interface WishRow {
  id: number;
  name: string;
  message: string;
  approved: boolean;
  created_at: string;
}

export interface RsvpStats {
  confirmed: number;
  declined: number;
  pending: number;
  expected: number;
  diets: Partial<Record<Diet, number>>;
}

export interface DashboardData {
  daysLeft: number | null;
  visits: number;
  visitsByDay: { day: string; total: number }[];
  guests: number;
  seats: number;
  rsvp: RsvpStats;
  wishes: number;
  wishesHidden: number;
  recentRsvps: Pick<RsvpRow, "id" | "name" | "attending" | "party_size" | "updated_at">[];
  recentWishes: WishRow[];
}

export interface Publication {
  online: boolean;
  dirty: boolean;
  publishedAt: string | null;
  publishedBy: string | null;
}

export interface Page<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
}
