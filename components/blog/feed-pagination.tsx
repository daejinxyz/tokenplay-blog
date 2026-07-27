import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeedPaginationProps {
  /** 1-based, as it appears in the URL. */
  currentPage: number;
  totalPages: number;
  /** "" for the main feed, "/category/staking" for a filtered one. */
  basePath?: string;
}

/**
 * Path-segment pagination.
 *
 * `/page/2` rather than `?page=2` on purpose: reading `searchParams` is a
 * dynamic API in Next 15, which would opt every feed page out of the Full Route
 * Cache and turn each request into a function invocation. Path segments stay
 * prerendered, indexable, and canonical-able.
 */
export function FeedPagination({ currentPage, totalPages, basePath = "" }: FeedPaginationProps) {
  if (totalPages <= 1) return null;

  // Page 1 is the bare path — /page/1 permanently redirects to it.
  const hrefFor = (page: number) => (page <= 1 ? basePath || "/" : `${basePath}/page/${page}`);

  const pages = pageWindow(currentPage, totalPages);

  return (
    <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-1.5">
      {currentPage > 1 ? (
        <Link
          href={hrefFor(currentPage - 1)}
          rel="prev"
          aria-label="Previous page"
          className={navButton}
        >
          <ChevronLeft size={16} aria-hidden />
        </Link>
      ) : (
        <span className={cn(navButton, disabled)} aria-hidden>
          <ChevronLeft size={16} />
        </span>
      )}

      {pages.map((page, index) =>
        page === null ? (
          <span key={`gap-${index}`} aria-hidden className="text-sand/40 px-1.5 font-sans text-sm">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={hrefFor(page)}
            aria-label={`Page ${page}`}
            aria-current={page === currentPage ? "page" : undefined}
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2 font-sans text-sm font-medium transition-colors",
              page === currentPage
                ? "bg-amber/15 text-amber"
                : "text-sand hover:text-ink hover:bg-white/5"
            )}
          >
            {page}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link
          href={hrefFor(currentPage + 1)}
          rel="next"
          aria-label="Next page"
          className={navButton}
        >
          <ChevronRight size={16} aria-hidden />
        </Link>
      ) : (
        <span className={cn(navButton, disabled)} aria-hidden>
          <ChevronRight size={16} />
        </span>
      )}
    </nav>
  );
}

const navButton =
  "inline-flex h-9 w-9 items-center justify-center rounded-md text-sand transition-colors hover:bg-white/5 hover:text-ink";
const disabled = "pointer-events-none opacity-30";

/**
 * First page, last page, and a window around the current one; `null` marks an
 * ellipsis. Keeps the control a fixed width no matter how many posts exist.
 */
function pageWindow(current: number, total: number): Array<number | null> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages = new Set<number>([1, total, current]);
  if (current - 1 > 1) pages.add(current - 1);
  if (current + 1 < total) pages.add(current + 1);

  const sorted = [...pages].sort((a, b) => a - b);
  const result: Array<number | null> = [];

  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(null);
    result.push(page);
  });

  return result;
}
