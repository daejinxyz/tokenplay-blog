import { notFound } from "next/navigation";
import { getPosts } from "@/lib/api";
import { ArticleCard } from "./article-card";
import { FeedHeaderCard } from "./feed-header-card";
import { FeedPagination } from "./feed-pagination";
import { HeroBanner } from "./hero-banner";
import { blogJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/json-ld";

interface FeedPageProps {
  title: string;
  description: string;
  /** 1-based page number from the URL. */
  page?: number;
  category?: string;
  tag?: string;
  /** "" for the main feed, "/category/staking" for a filtered one. */
  basePath?: string;
}

/**
 * The single feed implementation behind /, /page/[n], /category/* and /tag/*.
 *
 * Layout follows Figma 2063:9422 — the content column insets 32px and is pulled
 * up 96px so the glass header card overlaps the banner.
 */
export async function FeedPage({
  title,
  description,
  page = 1,
  category,
  tag,
  basePath = "",
}: FeedPageProps) {
  // The API is 0-based; URLs are 1-based.
  const { items, totalPages } = await getPosts({ page: page - 1, category, tag });

  // An out-of-range page must 404 rather than render an empty feed, or every
  // /page/999 becomes a thin indexable duplicate.
  if (items.length === 0 && page > 1) notFound();

  return (
    <>
      <JsonLd data={blogJsonLd(items)} />
      <HeroBanner />

      <div className="mx-auto w-full max-w-[1440px] px-4 md:px-8">
        <div className="-mt-16 flex flex-col gap-6 md:-mt-24 md:gap-8">
          <FeedHeaderCard title={title} description={description} />

          {items.length === 0 ? (
            <p className="rounded-card border-hairline bg-surface text-sand border p-8 text-center font-sans text-sm">
              No posts published yet. Check back soon.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((post, index) => (
                <ArticleCard key={post.id} post={post} priority={index === 0} />
              ))}
            </div>
          )}

          <FeedPagination currentPage={page} totalPages={totalPages} basePath={basePath} />
        </div>
      </div>
    </>
  );
}
