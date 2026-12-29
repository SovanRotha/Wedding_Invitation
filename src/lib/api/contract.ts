import type { Guest, RsvpInput, Wish, WishInput } from "@/lib/types";

/** Everything the site needs from a backend. See docs/backend.md for the HTTP shape. */
export interface WeddingApi {
  getGuest(slug: string): Promise<Guest | null>;
  submitRsvp(input: RsvpInput): Promise<void>;
  listWishes(): Promise<Wish[]>;
  createWish(input: WishInput): Promise<Wish>;
}
