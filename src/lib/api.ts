import type { RsvpInput, Wish, WishInput } from "./types";

/** What a guest's browser asks of the backend. next.config.ts forwards /api to Laravel. */
async function request(path: string, body?: unknown): Promise<Response> {
  const response = await fetch(`/api${path}`, {
    method: body ? "POST" : "GET",
    headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`The API responded ${response.status}`);
  return response;
}

const data = async <T>(response: Response) => ((await response.json()) as { data: T }).data;

export const api = {
  submitRsvp: async (input: RsvpInput): Promise<void> => void (await request("/rsvps", input)),
  listWishes: async () => data<Wish[]>(await request("/wishes")),
  createWish: async (input: WishInput) => data<Wish>(await request("/wishes", input)),
  recordVisit: async (guestSlug: string | null): Promise<void> => void (await request("/visits", { guestSlug })),
};
