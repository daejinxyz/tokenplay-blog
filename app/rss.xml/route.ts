import { getPosts } from "@/lib/api";
import { absoluteUrl, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/seo";

/**
 * Route handlers are NOT cached by default in Next 15 — without these two
 * exports this feed becomes a dynamic function that hits the backend on every
 * crawler request. Verify it shows as static in `next build` output.
 */
export const dynamic = "force-static";
export const revalidate = 3600;

/** Escape the five XML entities. Feed readers are unforgiving about raw & and <. */
const escapeXml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  // Hand-built rather than pulling an RSS library in for ~20 lines of strings.
  const { items } = await getPosts({ page: 0 }).catch(() => ({ items: [] as never[] }));

  const entries = items
    .map((post) => {
      const url = absoluteUrl(`/posts/${post.slug}`);
      const pubDate = post.publishedAt ? new Date(post.publishedAt).toUTCString() : "";

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <description>${escapeXml(post.excerpt)}</description>
      <category>${escapeXml(post.category.label)}</category>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ""}
      <enclosure url="${escapeXml(post.featuredImage.url.startsWith("http") ? post.featuredImage.url : absoluteUrl(post.featuredImage.url))}" type="image/webp" length="0" />
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE_TAGLINE)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(absoluteUrl("/rss.xml"))}" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "content-type": "application/rss+xml; charset=utf-8",
      "cache-control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
