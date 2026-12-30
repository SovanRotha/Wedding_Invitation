import { getUser, refreshSavedCopy } from "@/lib/site.server";

/** The dashboard calls this after every change, so guests see it at once. */
export async function POST() {
  if (!(await getUser())) return new Response(null, { status: 401 });
  await refreshSavedCopy();
  return new Response(null, { status: 204 });
}
