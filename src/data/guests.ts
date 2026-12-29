import type { Guest } from "@/lib/types";

/** Sample guest list. The Laravel API replaces this once connected. */
export const sampleGuests: Guest[] = [
  { slug: "vannak-family", name: { en: "Mr. Vannak & Family", km: "លោក វណ្ណៈ និងក្រុមគ្រួសារ" }, seats: 5 },
  { slug: "bopha", name: { en: "Miss Bopha", km: "កញ្ញា បុប្ផា" }, seats: 2 },
  { slug: "james-and-emily", name: { en: "James & Emily", km: "James និង Emily" }, seats: 2 },
];
