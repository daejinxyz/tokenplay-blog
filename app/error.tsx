"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * One root boundary covers every route. Per-segment boundaries that render the
 * same generic message are duplication.
 *
 * A thrown error renders as HTTP 500, which crawlers retry — deliberately not
 * converted to a 404, or a brief API outage would drop the catalogue from the
 * index.
 */
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    // Server-side detail is already in the platform logs; this captures the
    // client-side occurrence.
    console.error("Blog route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center gap-5 px-4 text-center">
      <p className="text-amber font-sans text-xs font-semibold tracking-[1px] uppercase">
        Something went wrong
      </p>
      <h1 className="font-display text-ink text-3xl font-bold">We could not load this page</h1>
      {/* The error message is intentionally not rendered — it can carry internals. */}
      <p className="text-sand font-sans text-sm">
        This is usually temporary. Try again in a moment, or head back to the blog.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-brand text-canvas rounded-full px-5 py-2 font-sans text-sm font-semibold transition-opacity hover:opacity-90"
        >
          Try again
        </button>
        <Link
          href="/"
          className="border-hairline text-sand hover:border-brand/40 hover:text-brand rounded-full border px-5 py-2 font-sans text-sm font-medium transition-colors"
        >
          Back to blog
        </Link>
      </div>
    </div>
  );
}
