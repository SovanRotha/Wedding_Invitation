import type { Metadata } from "next";
import { InvitationExperience } from "@/components/InvitationExperience";
import { getGuest, getSite } from "@/lib/site.server";

export async function generateMetadata(props: PageProps<"/invite/[guest]">): Promise<Metadata> {
  const { guest: slug } = await props.params;
  const [guest, site] = await Promise.all([getGuest(slug), getSite()]);
  if (!guest || !site?.online) return {};
  const { groom, bride } = site.content;
  return { title: `${guest.name.en || guest.name.km}, you are invited · ${groom.name.en || groom.name.km} & ${bride.name.en || bride.name.km}` };
}

export default async function PersonalInvitation(props: PageProps<"/invite/[guest]">) {
  const { guest } = await props.params;
  return <InvitationExperience addressee={await getGuest(guest)} />;
}
