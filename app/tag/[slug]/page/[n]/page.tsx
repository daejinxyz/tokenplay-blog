import { notFound } from "next/navigation";
import { FeedPage } from "@/components/blog/feed-page";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

/**
 * On-demand like the first tag page, and likewise noindex/follow. The empty
 * params array keeps this SSG-cached-on-first-request rather than fully dynamic.
 */
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string; n: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug, n } = await params;
  const tag = decodeURIComponent(slug);

  return {
    ...buildPageMetadata({
      title: `#${tag} — Page ${n} — Tokenplay Blog`,
      description: `Posts tagged ${tag} from the Tokenplay ecosystem.`,
      path: `/tag/${slug}/page/${n}`,
    }),
    robots: { index: false, follow: true },
  };
}

export default async function TagPaginated({ params }: Props) {
  const { slug, n } = await params;
  const page = Number(n);
  if (!Number.isInteger(page) || page < 2) notFound();

  const tag = decodeURIComponent(slug).trim();
  if (!tag) notFound();

  return (
    <FeedPage
      title={`#${tag}`}
      description={`Posts tagged ${tag} from the Tokenplay ecosystem.`}
      page={page}
      tag={tag}
      basePath={`/tag/${slug}`}
    />
  );
}
