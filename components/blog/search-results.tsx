"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CategoryPill } from "./category-pill";
import { formatDate } from "@/lib/format";
import type { BlogPostListItem, Paginated } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
const MIN_QUERY_LENGTH = 3;

type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; items: BlogPostListItem[]; total: number };

/**
 * Client-side search.
 *
 * Deliberately not server-rendered: results are noindex, so SSR buys no SEO,
 * and every distinct query would be a cache miss that turns /search into an
 * uncacheable function invocation. Fetching from the browser keeps the route a
 * static shell and puts the variable work on the client.
 */
export function SearchResults({ query }: { query: string }) {
  const [state, setState] = useState<State>({ status: "idle" });

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setState({ status: "idle" });
      return;
    }

    // Abort the in-flight request when the query changes, so a slow earlier
    // response can't overwrite a newer one.
    const controller = new AbortController();
    setState({ status: "loading" });

    fetch(`${API_BASE_URL}/v1/blog?search=${encodeURIComponent(trimmed)}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json() as Promise<{ success: boolean; data: Paginated<BlogPostListItem> }>;
      })
      .then((body) => {
        if (!body.success) throw new Error("api reported failure");
        setState({ status: "done", items: body.data.items, total: body.data.total });
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setState({ status: "error" });
      });

    return () => controller.abort();
  }, [query]);

  if (state.status === "idle") {
    return (
      <p className="text-sand font-sans text-sm">
        Enter at least {MIN_QUERY_LENGTH} characters to search.
      </p>
    );
  }

  if (state.status === "loading") {
    return (
      <div role="status" aria-live="polite" className="flex flex-col gap-3">
        <span className="sr-only">Searching</span>
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-card h-20 animate-pulse bg-white/5" />
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <p role="alert" className="text-sand font-sans text-sm">
        Search is unavailable right now. Please try again shortly.
      </p>
    );
  }

  if (state.items.length === 0) {
    return (
      <p aria-live="polite" className="text-sand font-sans text-sm">
        No posts match <span className="text-ink">{query}</span>.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-sand/70 font-sans text-xs">
        {state.total} {state.total === 1 ? "result" : "results"} for{" "}
        <span className="text-ink">{query}</span>
      </p>

      {state.items.map((post) => (
        <article
          key={post.id}
          className="group rounded-card bg-surface hover:border-brand/20 hover:bg-surface-hover relative flex gap-4 border border-transparent p-4 transition-colors"
        >
          <div className="rounded-thumb border-hairline relative hidden h-[72px] w-[115px] shrink-0 overflow-hidden border sm:block">
            <Image
              src={post.featuredImage.url}
              alt={post.featuredImage.alt}
              fill
              sizes="115px"
              className="object-cover"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryPill category={post.category} />
              <span className="text-sand font-sans text-xs">{formatDate(post.publishedAt)}</span>
            </div>
            <h2 className="font-display text-ink group-hover:text-brand text-base font-bold transition-colors">
              <Link
                href={`/posts/${post.slug}`}
                className="after:absolute after:inset-0 after:content-['']"
              >
                {post.title}
              </Link>
            </h2>
            <p className="clamp-2 text-sand font-sans text-xs leading-relaxed">{post.excerpt}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
