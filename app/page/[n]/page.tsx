import { notFound } from "next/navigation";
import { FeedPage } from "@/components/blog/feed-page";
import { getTotalPages } from "@/lib/api";
import { buildPageMetadata, SITE_TAGLINE } from "@/lib/seo";

export const revalidate = 300;

/**
 * Page 2..N. Page 1 is "/" — next.config redirects /page/1 there permanently so
 * one page never has two URLs.
 *
 * Never throws: a backend outage must not fail the build.
 */
export async function generateStaticParams() {
  const totalPages = await getTotalPages();
  return Array.from({ length: Math.max(totalPages - 1, 0) }, (_, index) => ({
    n: String(index + 2),
  }));
}

type Props = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: Props) {
  const { n } = await params;
  return buildPageMetadata({
    title: `Tokenplay Blog — Page ${n}`,
    description: SITE_TAGLINE,
    path: `/page/${n}`,
  });
}

export default async function PaginatedFeed({ params }: Props) {
  const { n } = await params;
  const page = Number(n);

  // Reject /page/abc and /page/0 before they reach the API.
  if (!Number.isInteger(page) || page < 2) notFound();

  return <FeedPage title="Tokenplay" description={SITE_TAGLINE} page={page} />;
}
