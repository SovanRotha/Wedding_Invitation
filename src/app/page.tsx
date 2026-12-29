import { InvitationExperience } from "@/components/InvitationExperience";

const MAX_NAME = 80;

/** The general invitation. /?to=Name addresses it to someone not on the guest list. */
export default async function Home({ searchParams }: PageProps<"/">) {
  const { to } = await searchParams;
  const name = typeof to === "string" ? to.trim().slice(0, MAX_NAME) : "";
  return <InvitationExperience addressee={name ? { slug: null, name: { en: name, km: name }, seats: null } : null} />;
}
