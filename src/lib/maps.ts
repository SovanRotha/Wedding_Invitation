import type { Venue } from "./types";

/** What to search for: coordinates if given, otherwise the name and address. */
export const mapQuery = (venue: Venue) => venue.mapQuery || [venue.name, venue.address].map((text) => text.en || text.km).filter(Boolean).join(", ");

export const directionsUrl = (venue: Venue) =>
  venue.mapsUrl || `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", destination: mapQuery(venue) })}`;

/** Keyless embed; swap for the Maps Embed API if you need custom styling. */
export const embedUrl = (query: string, locale: string) =>
  `https://www.google.com/maps?${new URLSearchParams({ q: query, z: "15", hl: locale, output: "embed" })}`;
