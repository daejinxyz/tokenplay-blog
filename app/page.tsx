import { FeedPage } from "@/components/blog/feed-page";
import { buildPageMetadata, SITE_TAGLINE } from "@/lib/seo";

/**
 * Fallback revalidation window, in seconds. The backend fires a webhook at
 * /api/revalidate on every publish, so this is the retry policy rather than the
 * primary mechanism: if that webhook is ever dropped, the feed is at most five
 * minutes stale and self-heals with no queue involved.
 *
 * Must be a literal — Next statically analyses segment config exports, so an
 * imported constant (REVALIDATE.list in lib/api.ts) is silently ignored and the
 * build fails. Keep this in sync with REVALIDATE.list.
 */
export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Tokenplay Blog — Ecosystem News & Updates",
  description: SITE_TAGLINE,
  path: "/",
});

export default function HomePage() {
  return <FeedPage title="Tokenplay" description={SITE_TAGLINE} page={1} />;
}
