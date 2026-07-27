import Link from "next/link";

/**
 * Deliberately synchronous and data-free.
 *
 * The 404 path is the one page that must render when the backend is down —
 * fetching "recent posts" to suggest here would make the error page depend on
 * the same API whose absence often causes people to land on it. Static links
 * cost nothing and always work.
 *
 * (The soft-404 status bug was caused by loading.tsx on the /posts/[slug]
 * segment, not by this file — see the note there.)
 */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-amber font-sans text-xs font-semibold tracking-[1px] uppercase">404</p>
      <h1 className="font-display text-ink text-3xl font-bold md:text-4xl">Page not found</h1>
      <p className="text-sand font-sans text-sm">
        This post may have been moved, unpublished, or never existed.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="bg-brand text-canvas rounded-full px-5 py-2 font-sans text-sm font-semibold transition-opacity hover:opacity-90"
        >
          Back to blog
        </Link>
        <Link
          href="/search"
          className="border-hairline text-sand hover:border-brand/40 hover:text-brand rounded-full border px-5 py-2 font-sans text-sm font-medium transition-colors"
        >
          Search posts
        </Link>
      </div>
    </div>
  );
}
