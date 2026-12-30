import type { NextConfig } from "next";
import { apiAddress as apiUrl, webAddress } from "./src/lib/address";

/** Where uploaded images are served from: the R2 bucket's public address, or Laravel's own /storage. */
const mediaUrl = webAddress(process.env.MEDIA_URL, process.env.API_URL ? `${apiUrl}/storage` : "http://localhost:8000/storage");

const config: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [new URL(`${mediaUrl}/images/**`)],
    // Every upload has a new address, so an optimised copy never goes stale.
    minimumCacheTTL: 2678400,
    // Next refuses to fetch from private addresses unless told to; only development needs it.
    dangerouslyAllowLocalIP: ["localhost", "127.0.0.1"].includes(new URL(mediaUrl).hostname),
  },
  // The API shares the website's origin: no CORS, and session cookies stay first-party.
  rewrites: async () => [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }],
  redirects: async () => [{ source: "/links", destination: "/admin/guests", permanent: false }],
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
};

export default config;
