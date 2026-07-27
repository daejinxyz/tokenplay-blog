import type { MetadataRoute } from "next";
import { getCategories, getSitemapEntries, getTotalPages } from "@/lib/api";
import { absoluteUrl } from "@/lib/seo";

export const revalidate = 3600;

/**
 * Includes the feed, every paginated feed page, every category page, and every
 * published post. Tag pages are excluded on purpose — they are noindex.
 *
 * `lastModified` comes from the post's `updatedAt` so a re-crawl is triggered by
 * a real edit rather than by the sitemap being regenerated.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [entries, categories, totalPages] = await Promise.all([
    getSitemapEntries().catch(() => []),
    getCategories().catch(() => []),
    getTotalPages(),
  ]);

  const newest = entries[0]?.updatedAt ? new Date(entries[0].updatedAt) : new Date();

  const feed: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: newest, changeFrequency: "daily", priority: 1 },
  ];

  // Page 1 is "/", so paginated URLs start at 2.
  for (let page = 2; page <= totalPages; page += 1) {
    feed.push({
      url: absoluteUrl(`/page/${page}`),
      lastModified: newest,
      changeFrequency: "daily",
      priority: 0.4,
    });
  }

  const categoryUrls: MetadataRoute.Sitemap = categories.map((category) => ({
    url: absoluteUrl(`/category/${category.slug}`),
    lastModified: newest,
    changeFrequency: "daily",
    priority: 0.6,
  }));

  const postUrls: MetadataRoute.Sitemap = entries.map((entry) => ({
    url: absoluteUrl(`/posts/${entry.slug}`),
    lastModified: new Date(entry.updatedAt),
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [...feed, ...categoryUrls, ...postUrls];
}
