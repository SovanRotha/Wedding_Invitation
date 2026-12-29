export const directionsUrl = (query: string) =>
  `https://www.google.com/maps/dir/?${new URLSearchParams({ api: "1", destination: query })}`;

/** Keyless embed; swap for the Maps Embed API if you need custom styling. */
export const embedUrl = (query: string, locale: string) =>
  `https://www.google.com/maps?${new URLSearchParams({ q: query, z: "15", hl: locale, output: "embed" })}`;
