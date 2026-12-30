import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import type { User } from "@/admin/types";
import type { Guest, OnlineSite, Site } from "./types";

const root = (process.env.API_URL || "http://127.0.0.1:8000").replace(/\/$/, "");

const get = (path: string, headers: Record<string, string> = {}) =>
  fetch(`${root}/api${path}`, { headers: { Accept: "application/json", ...headers }, cache: "no-store", signal: AbortSignal.timeout(10_000) });

/** The published website, or null when the backend cannot be reached. Asked for once per request. */
export const getSite = cache(async (): Promise<Site | null> => {
  // Always asked at request time, never while building.
  await connection();
  try {
    const response = await get("/site");
    if (!response.ok) throw new Error(`The API responded ${response.status}`);
    return ((await response.json()) as { data: Site }).data;
  } catch (error) {
    console.error("Could not load the wedding:", error);
    return null;
  }
});

/** The unpublished draft, for signed-in administrators. Null when signed out. */
export async function getPreview(): Promise<OnlineSite | null> {
  const response = await get("/admin/preview", { Cookie: (await cookies()).toString() });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`The API responded ${response.status}`);
  return ((await response.json()) as { data: OnlineSite }).data;
}

/** An unknown slug or an unreachable API still shows the general invitation. */
export const getGuest = cache(async (slug: string): Promise<Guest | null> => {
  try {
    const response = await get(`/guests/${encodeURIComponent(slug)}`);
    return response.ok ? ((await response.json()) as { data: Guest }).data : null;
  } catch {
    return null;
  }
});

/** The signed-in administrator, or null. */
export async function getUser(): Promise<User | null> {
  const response = await get("/admin/me", { Cookie: (await cookies()).toString() });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`The API responded ${response.status}`);
  return ((await response.json()) as { data: User }).data;
}
