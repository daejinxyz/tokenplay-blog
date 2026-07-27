import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api";
import { SITE_URL } from "@/lib/seo";

const SECRET_HEADER = "x-tokenplay-revalidate-secret";

/**
 * Constant-time secret comparison.
 *
 * Both sides are hashed first for two reasons, and neither is decoration:
 * `timingSafeEqual` throws on unequal buffer lengths, and catching that throw
 * would reintroduce a length oracle — fixed-width digests remove both problems.
 * A plain `===` would short-circuit at the first differing byte, leaking
 * prefix-correctness through response time, which is exactly how secret
 * comparisons get broken byte by byte.
 */
function secretMatches(provided: string, expected: string): boolean {
  const a = createHash("sha256").update(provided).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

interface RevalidateBody {
  action?: string;
  slug?: string;
}

/**
 * Cache-invalidation sink, called by tokenplay-backend after a blog write.
 *
 * POST handlers are never cached, so no segment config is needed here.
 */
export async function POST(request: Request) {
  const expected = process.env.REVALIDATE_SECRET;

  // Fail closed. A missing secret is a misconfiguration, never "auth disabled".
  if (!expected) {
    console.error("REVALIDATE_SECRET is not set — refusing to revalidate");
    return Response.json({ success: false, message: "not configured" }, { status: 500 });
  }

  const provided = request.headers.get(SECRET_HEADER);
  if (!provided || !secretMatches(provided, expected)) {
    // 401 rather than 404: the path is in the repo, so obscurity buys nothing.
    return Response.json({ success: false, message: "unauthorized" }, { status: 401 });
  }

  let body: RevalidateBody;
  try {
    body = (await request.json()) as RevalidateBody;
  } catch {
    return Response.json({ success: false, message: "invalid json" }, { status: 400 });
  }

  const slug = typeof body.slug === "string" ? body.slug.slice(0, 200) : undefined;
  const action = typeof body.action === "string" ? body.action.slice(0, 40) : "unknown";

  // Every write moves the feed (a card's title, excerpt or date), so the list
  // tag is always busted; the post tag is only busted when we know which post.
  const invalidated: string[] = [TAGS.list];
  revalidateTag(TAGS.list);

  if (slug) {
    revalidateTag(TAGS.post(slug));
    invalidated.push(TAGS.post(slug));
  }

  console.log(`Revalidated [${action}] ${invalidated.join(", ")}`);

  // Pre-warm the purged routes.
  //
  // On-demand invalidation behaves as a hard purge, not stale-while-revalidate,
  // so the next visitor would otherwise absorb a blocking cold render. The
  // backend just completed a write, which proves the API is up right now — so
  // warming here moves that cost onto our own request instead of a reader's or
  // a crawler's. Best-effort; failures are irrelevant.
  const warm = [SITE_URL, slug ? `${SITE_URL}/posts/${slug}` : null].filter((url): url is string =>
    Boolean(url)
  );

  await Promise.allSettled(
    warm.map((url) =>
      fetch(url, { cache: "no-store", signal: AbortSignal.timeout(2000) }).catch(() => null)
    )
  );

  return Response.json({ success: true, data: { action, invalidated } });
}
