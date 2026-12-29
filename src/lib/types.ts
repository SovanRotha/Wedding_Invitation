import type { StaticImageData } from "next/image";

export type Locale = "en" | "km";

/** A piece of copy in both languages. */
export type Text = Record<Locale, string>;

export interface Photo {
  src: StaticImageData;
  alt: Text;
  /** CSS object-position, for photographs whose subject is off-centre. */
  focus?: string;
}

export interface Person {
  name: Text;
  parents: Text;
}

export interface Venue {
  name: Text;
  hall: Text;
}

export interface WeddingEvent {
  id: string;
  title: Text;
  /** ISO 8601 with the venue's UTC offset. */
  start: string;
  end: string;
  venue: Venue;
  note: Text;
}

export interface StoryChapter {
  date: Text;
  title: Text;
  body: Text;
  photo: Photo;
}

/** The couple's song: an audio file in public/, or a YouTube video shown on the page. */
export type Music = { title: Text } & ({ kind: "file"; src: string } | { kind: "youtube"; youTubeId: string });

export interface GiftAccount {
  bank: string;
  holder: string;
  number: string;
  currency: string;
}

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
}
