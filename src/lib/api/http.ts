import type { WeddingApi } from "./contract";

/** Talks to the Laravel API. Responses use Laravel's { data: ... } resource envelope. */
export function createHttpApi(baseUrl: string): WeddingApi {
  const root = baseUrl.replace(/\/$/, "");

  async function request(path: string, body?: unknown): Promise<Response> {
    return fetch(root + path, {
      method: body ? "POST" : "GET",
      headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  }

  async function unwrap<T>(response: Response): Promise<T> {
    if (!response.ok) throw new Error(`Wedding API responded ${response.status}`);
    return ((await response.json()) as { data: T }).data;
  }

  return {
    async getGuest(slug) {
      const response = await request(`/guests/${encodeURIComponent(slug)}`);
      return response.status === 404 ? null : unwrap(response);
    },
    async submitRsvp(input) {
      const response = await request("/rsvps", input);
      if (!response.ok) throw new Error(`Wedding API responded ${response.status}`);
    },
    async listWishes() {
      return unwrap(await request("/wishes"));
    },
    async createWish(input) {
      return unwrap(await request("/wishes", input));
    },
  };
}
