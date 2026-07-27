import { notFound } from "next/navigation";
import { FeedPage } from "@/components/blog/feed-page";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

/**
 * Empty params, deliberately — not an omitted function.
 *
 * Tags are an unbounded free-text set, so prerendering hundreds of pages to
 * serve a handful is waste. But returning [] still marks the route as SSG, so
 * each tag page is rendered once on first request and then cached like any other
 * ISR page. Omitting generateStaticParams entirely would instead make the route
 * fully dynamic, re-rendering on every single request.
 *
 * Tag pages are followed but not indexed — they are near-duplicate slices of
 * content already indexed under /category and /posts, which is the thin-content
 * pattern that dilutes crawl budget.
 */
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const tag = decodeURIComponent(slug);

  return {
    ...buildPageMetadata({
      title: `#${tag} — Tokenplay Blog`,
      description: `Posts tagged ${tag} from the Tokenplay ecosystem.`,
      path: `/tag/${slug}`,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function TagPage({ params }: Props) {
  const { slug } = await params;
  const tag = decodeURIComponent(slug).trim();
  if (!tag) notFound();

  return (
    <FeedPage
      title={`#${tag}`}
      description={`Posts tagged ${tag} from the Tokenplay ecosystem.`}
      page={1}
      tag={tag}
      basePath={`/tag/${slug}`}
    />
  );
}
