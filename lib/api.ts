import type {
  BlogCategory,
  BlogPostDetail,
  BlogPostListItem,
  Paginated,
  SitemapEntry,
} from "./types";

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3001";

/** Feed page size. Must match BLOG_PAGE_SIZE in the backend. */
export const PAGE_SIZE = 10;

/** Cache tags. Two, deliberately — see below. */
export const TAGS = {
  /** Every list-ish surface: feed, category, tag, sitemap, rss. */
  list: "blog:list",
  /** One post detail page. */
  post: (slug: string) => `blog:post:${slug}`,
} as const;

/** Feeds move when anything is published; details rarely change once live. */
export const REVALIDATE = { list: 300, post: 3600 } as const;

interface Envelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface FetchOptions {
  tags: string[];
  revalidate: number;
  /**
   * Treat 404 as "this resource does not exist" and return null.
   *
   * Opt-in, because it is only meaningful for a single addressable resource. On a
   * collection endpoint a 404 means the route is missing — a misconfigured or
   * half-deployed API — and mapping that to an empty list would render a
   * plausible "No posts published yet" page over a broken backend.
   */
  allow404?: boolean;
}

/**
 * Single entry point to the blog API.
 *
 * Throws on any non-OK response, which lands in the nearest error boundary. A
 * 500 tells crawlers to retry, whereas converting API failures into 404s would
 * let a short backend blip drop the catalogue from the index.
 */
async function apiFetch<T>(
  path: string,
  { tags, revalidate, allow404 = false }: FetchOptions
): Promise<T | null> {
  let res: Response;

  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      // Explicit: fetch is NOT cached by default in Next 15. Without this every
      // ISR revalidation would hit the origin.
      cache: "force-cache",
      next: { tags, revalidate },
      // Fires before the platform's own function timeout, so a slow backend
      // surfaces as our error page rather than Vercel's.
      signal: AbortSignal.timeout(5000),
      headers: { accept: "application/json" },
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown error";
    throw new ApiError(`Blog API unreachable at ${path}: ${reason}`, 503);
  }

  if (res.status === 404 && allow404) return null;

  if (!res.ok) {
    // Deliberately excludes the response body — it can carry internals.
    throw new ApiError(`Blog API returned ${res.status} for ${path}`, res.status);
  }

  const body = (await res.json()) as Envelope<T>;

  // A 200 carrying success:false is a server bug; rendering it as an empty
  // state would hide the failure behind a plausible-looking page.
  if (!body?.success) {
    throw new ApiError(
      `Blog API reported failure for ${path}: ${body?.message ?? "no message"}`,
      502
    );
  }

  return body.data;
}

const qs = (params: Record<string, string | number | undefined>): string => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const str = search.toString();
  return str ? `?${str}` : "";
};

const EMPTY_PAGE: Paginated<BlogPostListItem> = {
  items: [],
  page: 0,
  pageSize: PAGE_SIZE,
  total: 0,
  totalPages: 0,
};

// ── Reads ────────────────────────────────────────────────────────────────────

export interface GetPostsParams {
  page?: number;
  category?: string;
  tag?: string;
}

/** `page` is 0-based here, matching the backend. Routes convert from 1-based. */
export async function getPosts({ page = 0, category, tag }: GetPostsParams = {}): Promise<
  Paginated<BlogPostListItem>
> {
  const data = await apiFetch<Paginated<BlogPostListItem>>(
    `/v1/blog${qs({ page, limit: PAGE_SIZE, category, tag })}`,
    { tags: [TAGS.list], revalidate: REVALIDATE.list }
  );
  return data ?? EMPTY_PAGE;
}

/**
 * Must be called with the identical URL from both the page body and
 * `generateMetadata` so Next's per-request memoization collapses them into a
 * single upstream call.
 */
export async function getPost(slug: string): Promise<BlogPostDetail | null> {
  return apiFetch<BlogPostDetail>(`/v1/blog/${encodeURIComponent(slug)}`, {
    tags: [TAGS.post(slug)],
    revalidate: REVALIDATE.post,
    // The one place a 404 is meaningful: an unpublished or deleted post.
    allow404: true,
  });
}

export async function getCategories(): Promise<BlogCategory[]> {
  const data = await apiFetch<BlogCategory[]>("/v1/blog/categories", {
    tags: [TAGS.list],
    revalidate: REVALIDATE.list,
  });
  return data ?? [];
}

/** Every published slug — for sitemap.xml and RSS. Unpaginated by design. */
export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  const data = await apiFetch<SitemapEntry[]>("/v1/blog/sitemap", {
    tags: [TAGS.list],
    revalidate: REVALIDATE.post,
  });
  return data ?? [];
}

/**
 * Slugs to prerender at build time.
 *
 * Never throws: an uncaught error in `generateStaticParams` fails the whole
 * deploy. With `dynamicParams` left on, returning [] degrades to fully
 * on-demand rendering instead of blocking a release on backend availability.
 */
export async function getSlugsForBuild(limit = 50): Promise<string[]> {
  try {
    const entries = await getSitemapEntries();
    return entries.slice(0, limit).map((entry) => entry.slug);
  } catch {
    return [];
  }
}

/** Total pages in the main feed, for `/page/[n]` params. Never throws. */
export async function getTotalPages(category?: string, tag?: string): Promise<number> {
  try {
    const { totalPages } = await getPosts({ page: 0, category, tag });
    return totalPages;
  } catch {
    return 0;
  }
}
