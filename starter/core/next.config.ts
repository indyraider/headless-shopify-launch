import type { NextConfig } from "next";

/* The policy only reports. A wrong policy in enforce mode breaks the shop; report-only just logs
   each blocked load to the browser console. Rename the header to Content-Security-Policy once
   every page type shows a clean console on the preview (see the README). Each add-on that loads
   from another host says which part of this to extend. */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://cdn.shopify.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com" }] },
  async headers() {
    const headers = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      // Development needs inline eval for hot reload, so the policy only runs in production.
      ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy-Report-Only", value: csp }] : []),
    ];
    return [{ source: "/:path*", headers }];
  },
};

export default nextConfig;
