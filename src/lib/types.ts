export type Locale = "en" | "km";

/** A piece of copy in both languages. */
export type Text = Record<Locale, string>;

/** An image from the media library. */
export interface Photo {
  id: number;
  src: string;
  width: number;
  height: number;
  alt: Text;
  /** CSS object-position, for photographs whose subject is off-centre. */
  focus: string;
  /** Average colour, shown while the photograph loads. */
  color: string;
}

export interface Person {
  name: Text;
  initial: string;
  parents: Text;
  introduction: Text;
  photo: Photo | null;
}

export interface Venue {
  id: number;
  name: Text;
  hall: Text;
  city: Text;
  address: Text;
  /** Coordinates or a Google Maps place name. */
  mapQuery: string;
  /** A Google Maps link, preferred over mapQuery for directions. */
  mapsUrl: string;
  photos: Photo[];
}

export interface WeddingEvent {
  id: string;
  venueId: number | null;
  title: Text;
  /** ISO 8601 with the venue's UTC offset. */
  start: string;
  end: string;
  hall: Text;
  note: Text;
}

export interface ScheduleItem {
  id: number;
  time: string;
  title: Text;
  note: Text;
}

export interface StoryChapter {
  id: number;
  date: Text;
  title: Text;
  body: Text;
  photo: Photo | null;
}

/** The couple's song: an uploaded audio file, or a YouTube video shown on the page. */
export type Music = { title: Text } & ({ kind: "file"; src: string } | { kind: "youtube"; youTubeId: string });

export interface GiftAccount {
  id: number;
  bank: string;
  holder: string;
  number: string;
  currency: string;
}

export type SectionKey = "greeting" | "song" | "story" | "countdown" | "details" | "gallery" | "location" | "rsvp" | "guestbook" | "gift" | "closing";

export interface Appearance {
  /** A key of site/templates.ts. */
  template?: string;
  colors: Record<"ivory" | "cream" | "gold" | "goldDark" | "bronze" | "ink", string>;
  fonts: Record<"display" | "body" | "caps" | "script", string>;
  decor: Record<"flowers" | "petals" | "pearls" | "frames", boolean>;
  motion: "full" | "reduced";
  /** What greets guests before the invitation. */
  opening: "curtain" | "envelope" | "none";
  background: Photo | null;
}

/** Everything administrators publish. Built by the backend's app/Services/SiteContent.php. */
export interface WeddingContent {
  groom: Person;
  bride: Person;
  date: string | null;
  replyBy: string | null;
  subtitle: Text;
  photos: Record<"hero" | "closing" | "share", Photo | null>;
  venues: Venue[];
  events: WeddingEvent[];
  schedule: ScheduleItem[];
  dressCode: { title: Text; note: Text; swatches: { hex: string; name: Text }[] };
  additionalInfo: Text;
  story: StoryChapter[];
  gallery: Photo[];
  giftAccounts: GiftAccount[];
  music: Music | null;
  /** Visible sections, in order. */
  sections: SectionKey[];
  appearance: Appearance;
  /** Reworded interface texts, by their path in i18n/ui.ts. */
  texts: Record<string, Partial<Text>>;
}

/** Switches that act without publishing. */
export interface SiteSettings {
  rsvpOpen: boolean;
  guestbookOpen: boolean;
  openInviteSeats: number;
  languages: Locale[];
  defaultLanguage: Locale;
}

export interface OnlineSite {
  online: true;
  content: WeddingContent;
  settings: SiteSettings;
}

export type Site = OnlineSite | { online: false; message: Text };

/** A guest with a personal invitation at /invite/{slug}. */
export interface Guest {
  slug: string;
  name: Text;
  /** Seats reserved, which caps the RSVP party size. */
  seats: number;
}

export type Diet = "vegetarian" | "vegan" | "halal" | "noSeafood" | "noNuts";

export interface RsvpInput {
  guestSlug: string | null;
  name: string;
  phone: string;
  attending: boolean;
  partySize: number;
  diets: Diet[];
  dietNote: string;
  message: string;
}

export interface WishInput {
  name: string;
  message: string;
}

export interface Wish extends WishInput {
  id: string;
  createdAt: string;
  /** False while a wish waits for the couple to approve it. */
  approved: boolean;
}
