import type { Metadata } from "next";
import { InvitationExperience } from "@/components/InvitationExperience";
import { wedding } from "@/data/wedding";
import { api } from "@/lib/api";

/** An unknown slug or an unreachable API still shows the general invitation. */
async function findGuest(props: PageProps<"/invite/[guest]">) {
  const { guest: slug } = await props.params;
  return api.getGuest(slug).catch(() => null);
}

export async function generateMetadata(props: PageProps<"/invite/[guest]">): Promise<Metadata> {
  const guest = await findGuest(props);
  return guest ? { title: `${guest.name.en}, you are invited · ${wedding.groom.name.en} & ${wedding.bride.name.en}` } : {};
}

export default async function PersonalInvitation(props: PageProps<"/invite/[guest]">) {
  const guest = await findGuest(props);
  return <InvitationExperience addressee={guest} />;
}
