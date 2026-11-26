// Sent with every response. There is no full Content-Security-Policy yet:
// Clerk, Crisp and Stripe each need their own script, frame and connect
// sources, so that needs testing against a preview deployment first.
// `frame-ancestors 'none'` restricts only who may frame the app.
const securityHeaders = [
  // Stop pages being framed by other sites (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  // Don't let browsers guess a different content type for responses.
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), browsing-topics=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
