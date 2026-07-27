import type { NextConfig } from "next";

/**
 * Fail the build on a missing var rather than shipping a site that renders
 * "undefined" into canonical URLs. Only the three the blog genuinely needs —
 * deliberately not the 18-var wallet gate frontend-v2 uses.
 */
const REQUIRED_ENV = ["API_BASE_URL", "NEXT_PUBLIC_API_BASE_URL", "NEXT_PUBLIC_SITE_URL"] as const;

if (process.env.NODE_ENV === "production") {
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Pinned to /blog/** on purpose: a bare hostname would turn the image
      // optimizer into an open proxy for every object in a production bucket.
      {
        protocol: "https",
        hostname: "tokenplay-prod.oss-us-east-1.aliyuncs.com",
        pathname: "/blog/**",
      },
      {
        protocol: "https",
        hostname: "tokenplay-staging.oss-ap-northeast-1.aliyuncs.com",
        pathname: "/blog/**",
      },
    ],
    // Sources are already WebP. AVIF would add a second billed transformation
    // per variant for single-digit-percent savings on photos.
    formats: ["image/webp"],
    // OSS keys are content-addressed (blog/<uuid>.webp), so a URL's bytes never
    // change — the cold origin fetch should be paid once per variant, ever.
    minimumCacheTTL: 31_536_000,
  },

  async redirects() {
    return [
      // Page 1 lives at "/". Two URLs for one page is a duplicate-content
      // own-goal, so /page/1 is a permanent redirect rather than an alias.
      { source: "/page/1", destination: "/", permanent: true },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
