import { sampleGuests } from "@/data/guests";
import { sampleWishes } from "@/data/wishes";
import type { Wish } from "@/lib/types";
import { readStored, writeStored } from "@/lib/storage";
import type { WeddingApi } from "./contract";

const WISHES = "wedding.wishes";
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Stands in for the Laravel API. Nothing leaves the visitor's browser, so the
 * couple will NOT receive replies until NEXT_PUBLIC_API_URL is set.
 */
export const sampleApi: WeddingApi = {
  async getGuest(slug) {
    return sampleGuests.find((g) => g.slug === slug) ?? null;
  },
  async submitRsvp() {
    await pause(900);
  },
  async listWishes() {
    await pause(500);
    return [...(readStored<Wish[]>(WISHES) ?? []), ...sampleWishes];
  },
  async createWish(input) {
    await pause(600);
    const wish: Wish = { ...input, id: crypto.randomUUID?.() ?? String(Date.now()), createdAt: new Date().toISOString() };
    writeStored(WISHES, [wish, ...(readStored<Wish[]>(WISHES) ?? [])]);
    return wish;
  },
};
