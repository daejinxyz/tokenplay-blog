import { Suspense } from "react";
import { SearchBox } from "@/components/blog/search-box";
import { SearchResults } from "@/components/blog/search-results";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Search",
  description: "Search the Tokenplay blog.",
  path: "/search",
  // Search result pages have no SEO value and would be thin duplicates.
  noIndex: true,
});

type Props = { searchParams: Promise<{ q?: string }> };

/**
 * A static shell around a client island.
 *
 * Reading `searchParams` makes this route dynamic — unavoidable and fine here,
 * because it is the one route with no SEO stake and no cacheable output. Every
 * other route stays static.
 */
export default async function SearchPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 md:px-8">
      <h1 className="font-display text-ink text-2xl font-bold md:text-3xl">Search</h1>

      <div className="mt-5 mb-8">
        <SearchBox
          className="w-full [&_input]:h-10 [&_input]:w-full [&_input]:text-sm"
          defaultValue={q}
        />
      </div>

      <Suspense fallback={<div className="rounded-card h-20 animate-pulse bg-white/5" />}>
        <SearchResults query={q} />
      </Suspense>
    </div>
  );
}
