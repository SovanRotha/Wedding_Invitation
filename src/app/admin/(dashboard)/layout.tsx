import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { Shell } from "@/admin/Shell";
import { getUser } from "@/lib/site.server";

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/admin/login");
  return <Shell user={user}>{children}</Shell>;
}
