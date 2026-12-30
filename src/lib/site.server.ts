import { revalidateTag, unstable_cache } from "next/cache";
import { cookies } from "next/headers";
import { after, connection } from "next/server";
import { cache } from "react";
import type { User } from "@/admin/types";
import { apiAddress as root } from "./address";
import type { Guest, OnlineSite, Site } from "./types";


/** Free hosting puts an idle backend to sleep, and waking it can take a minute. */
const WAKE_MS = 90_000;
/** How long a guest is kept waiting when there is no saved copy to show. */
const PATIENCE_MS = 8_000;
/** Dashboard changes refresh the saved copy at once; this catches anything else. */
const REFRESH_S = 300;
const SAVED_COPY = "wedding";

const get = (path: string, headers: Record<string, string> = {}) =>
  fetch(`${root}/api${path}`, { headers: { Accept: "application/json", ...headers }, cache: "no-store", signal: AbortSignal.timeout(WAKE_MS) });

/**
 * Kept across requests and deployments. An old copy is shown while a new one is
 * fetched, and a failed fetch throws, which leaves the old copy in place.
 */
const savedSite = unstable_cache(
  async (): Promise<Site> => {
    const response = await get("/site");
    if (!response.ok) throw new Error(`The API responded ${response.status}`);
    const { data } = (await response.json()) as { data?: Site };
    // A host's own "starting up" page must never be saved as the wedding.
    if (typeof data?.online !== "boolean") throw new Error("The API did not send the wedding");
    return data;
  },
  ["site", root],
  { tags: [SAVED_COPY], revalidate: REFRESH_S },
);

/** Everyone's name and seats, so personal links open while the backend sleeps. Needs SITE_KEY on both sides. */
const savedGuests = unstable_cache(
  async (): Promise<Guest[]> => {
    const response = await get("/guests", { "X-Site-Key": process.env.SITE_KEY ?? "" });
    if (!response.ok) throw new Error(`The API responded ${response.status} for the guest list`);
    const { data } = (await response.json()) as { data?: Guest[] };
    if (!Array.isArray(data)) throw new Error("The API did not send the guest list");
    return data;
  },
  ["guests", root],
  { tags: [SAVED_COPY], revalidate: REFRESH_S },
);

/** The answer, or null once patience runs out. The work carries on, so the next visitor finds a saved copy. */
async function soon<T>(work: Promise<T>): Promise<T | null> {
  const settled = work.catch((error) => {
    console.error("Could not load the wedding:", error);
    return null;
  });
  after(() => settled);
  return Promise.race([settled, new Promise<null>((resolve) => setTimeout(resolve, PATIENCE_MS, null))]);
}

/** The published website, or null when there is no copy of it and the backend cannot be reached. Asked for once per request. */
export const getSite = cache(async (): Promise<Site | null> => {
  // Always asked at request time, never while building.
  await connection();
  return soon(savedSite());
});

/** An unknown slug or an unreachable API still shows the general invitation. */
export const getGuest = cache(async (slug: string): Promise<Guest | null> => {
  await connection();
  if (process.env.SITE_KEY) return (await soon(savedGuests()))?.find((guest) => guest.slug === slug) ?? null;
  return soon(
    get(`/guests/${encodeURIComponent(slug)}`).then(async (response) => (response.ok ? ((await response.json()) as { data: Guest }).data : null)),
  );
});

/** Replaces the saved copy after a change in the dashboard. Only for Route Handlers. */
export async function refreshSavedCopy(): Promise<void> {
  // "max" keeps the old copy until the new one has arrived.
  revalidateTag(SAVED_COPY, "max");
  await Promise.allSettled([savedSite(), ...(process.env.SITE_KEY ? [savedGuests()] : [])]);
}

/** The unpublished draft, for signed-in administrators. Null when signed out. */
export async function getPreview(): Promise<OnlineSite | null> {
  const response = await get("/admin/preview", { Cookie: (await cookies()).toString() });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`The API responded ${response.status}`);
  return ((await response.json()) as { data: OnlineSite }).data;
}

/** The signed-in administrator, or null. */
export async function getUser(): Promise<User | null> {
  const response = await get("/admin/me", { Cookie: (await cookies()).toString() });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`The API responded ${response.status}`);
  return ((await response.json()) as { data: User }).data;
}
