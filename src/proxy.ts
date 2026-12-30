import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

/**
 * To the backend, every guest seems to arrive from this server. So their own
 * address goes along, signed, or its limits would count them all as one visitor.
 */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete("x-visitor");
  const key = process.env.SITE_KEY;
  // On Vercel, x-real-ip is set by Vercel itself and cannot be chosen by the visitor.
  const address = request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (key && address) headers.set("x-visitor", `${address} ${createHmac("sha256", key).update(address).digest("hex")}`);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/api/:path*" };
