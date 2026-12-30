import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { InvitationExperience } from "@/components/InvitationExperience";
import { getPreview } from "@/lib/site.server";
import { SiteShell } from "@/site/SiteShell";

export const metadata: Metadata = { title: "Draft preview" };

/** The unpublished draft, drawn by the same components guests see. Administrators only. */
export default async function PreviewPage() {
  const site = await getPreview();
  if (!site) redirect("/admin/login");
  return (
    <SiteShell site={site} preview>
      <InvitationExperience addressee={null} />
    </SiteShell>
  );
}
