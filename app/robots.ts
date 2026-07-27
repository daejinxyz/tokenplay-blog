import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

/** Fully static — no fetch, so this never depends on the API being up. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /search and /tag are noindex via metadata; disallowing them here as
        // well keeps crawl budget on the feed, categories and posts.
        disallow: ["/search", "/api/"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
