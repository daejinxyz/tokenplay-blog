# tokenplay-blog

Public blog for Tokenplay — `blog.tokenplay.ai`. Next.js 15 (App Router), React 19,
TypeScript, Tailwind v4, shadcn/ui. Deployed on Vercel.

Design source of truth: Figma `Tokenplay-V3`, node [`2063-9403`](https://www.figma.com/design/tYt018cbutyarr0hQiKBwn/Tokenplay-V3?node-id=2063-9403).

---

## Architecture

This site is **read-only**. It holds no database driver and no credentials beyond a
webhook secret.

```
Reader ──► Vercel (this repo)          ──HTTPS GET──►  api.tokenplay.ai  ──►  ApsaraDB MongoDB
           • ISR static HTML at edge      (cached,         Express 5 +           db: tokenplay
           • /api/revalidate  ◄──POST──   tagged)          Mongoose 8
           • /_next/image ──────────────────────────────►  Alibaba OSS (tokenplay-prod)
```

Blog content is authored in **tokenplay-frontend-admin** (Blog → Posts) and written
through `/v1/blog/admin/*` in **tokenplay-backend**. Nothing about authoring lives here.

Why not connect to MongoDB directly:

1. **Model duplication.** The Mongoose schema, HTML sanitization, and the definition of
   "published" would exist in two repos and drift. The first divergence ships a draft to
   Google.
2. **The cache boundary.** Every `fetch` URL is a Data Cache key that `revalidateTag` can
   invalidate. Direct DB access means hand-rolling that for a worse result.
3. Vercel's egress IPs are dynamic, so ApsaraDB would need a wide allowlist or paid
   Secure Compute.

---

## Local development

Requires `tokenplay-backend` running on `:3001`.

```bash
cp .env.example .env.local     # defaults already point at localhost:3001
npm install
npm run dev                    # http://localhost:3000
```

Seed sample posts (uses the Figma copy, so the feed can be compared to the mock):

```bash
cd ../../tokenplay-backend && npx ts-node --transpile-only scripts/seed-blog.ts
```

Seeded posts reference local images in `public/seed/`. Real posts carry absolute OSS URLs
written by the upload endpoint — `images.remotePatterns` is pinned to the OSS buckets and
should stay that way.

End-to-end check (backend on `:3001`, this site built and running on `:3100`):

```bash
cd ../../tokenplay-backend && npx ts-node --transpile-only scripts/test-blog-e2e.ts
```

---

## Environment variables

| Variable | Scope | Purpose |
|---|---|---|
| `API_BASE_URL` | server | Tokenplay API base. Never exposed to the browser. |
| `NEXT_PUBLIC_API_BASE_URL` | client | Same API — used **only** by the client-side search box. |
| `NEXT_PUBLIC_SITE_URL` | both | Canonical origin. Drives canonical tags, sitemap, OG URLs. |
| `REVALIDATE_SECRET` | server | Shared secret for `POST /api/revalidate`. Must equal `BLOG_REVALIDATE_SECRET` in tokenplay-backend. |

The first three are asserted at build time in `next.config.ts` — a production build fails
rather than shipping `undefined` inside canonical URLs. Set all four per Vercel
environment; point Preview at staging.

Corresponding backend variables:

```
BLOG_SITE_URL=https://blog.tokenplay.ai
BLOG_REVALIDATE_SECRET=<same value as REVALIDATE_SECRET>
ALLOWED_ORIGINS=<every existing origin>,https://blog.tokenplay.ai
```

> `ALLOWED_ORIGINS` is currently unset on the backend, which makes CORS reflect any origin
> with `credentials: true`. Setting it is a **breaking change** — every existing origin
> must be enumerated or the current apps stop working.

---

## Rendering and caching

| Route | Mode | Fallback revalidate |
|---|---|---|
| `/`, `/page/[n]` | Static / ISR | 300s |
| `/posts/[slug]` | ISR, newest 50 prerendered, rest on demand | 3600s |
| `/category/[slug]` (`/page/[n]`) | ISR, all categories prerendered | 300s |
| `/tag/[slug]` (`/page/[n]`) | ISR, on first request, `noindex` | 300s |
| `sitemap.xml`, `rss.xml`, `robots.txt`, `opengraph-image` | Static | 3600s |
| `/search` | Dynamic, `noindex` | — |
| `/api/revalidate` | Dynamic (POST) | — |

**Build gate:** `npm run build` must show `○` or `●` for every content route. A `ƒ` on
anything other than `/search` and `/api/revalidate` means something opted into dynamic
rendering and every request now hits the origin.

Three Next 15 defaults that silently break this:

- `fetch` is **not** cached by default → `lib/api.ts` passes `cache: "force-cache"` explicitly.
- Route handlers are **not** cached by default → `rss.xml` sets `dynamic = "force-static"`.
- Segment config exports must be **literals**. `export const revalidate = REVALIDATE.list`
  is silently ignored and fails the build; the numbers are inlined with a comment.

### Revalidation

On-demand invalidation is the mechanism; the time-based window is the retry policy. That
pairing is why there is no queue, no dead-letter handling, and no idempotency keys — a
dropped webhook self-heals within 5 minutes.

Two cache tags only:

```
blog:list          → feed, pagination, category, tag, sitemap, rss
blog:post:<slug>   → one post detail page
```

Per-category tags were considered and rejected: any post edit changes the title, excerpt
or date shown on cards, so `blog:list` is busted on every write regardless.

`POST /api/revalidate` authenticates with a header secret compared via SHA-256 digest +
`timingSafeEqual`, and **fails closed** if `REVALIDATE_SECRET` is unset. After
invalidating it pre-warms the purged routes: on-demand invalidation behaves as a hard
purge rather than stale-while-revalidate, and the backend has just proved the API is up,
so the cold render is absorbed by our own request instead of a reader's.

### Failure behaviour

A **time-based** revalidation that fails keeps serving the last good HTML indefinitely —
readers see slightly stale posts, never an error page. This is the main reason
`dynamic = "force-dynamic"` must never be added to a content route.

Build-time behaviour is deliberately asymmetric:

- `generateStaticParams` **never throws** (returns `[]`), so a backend outage degrades to
  on-demand rendering instead of blocking a release.
- A **page render** that fails **does** fail the build. That is intended: a failed deploy
  leaves the existing site serving, whereas a "successful" deploy full of empty feeds
  would cache emptiness for every reader.

---

## Images

Featured images live in Alibaba OSS at `blog/<uuid>.webp`, uploaded through the backend
(which re-encodes to WebP, caps width at 1600px, strips EXIF, stores dimensions and a blur
placeholder, and sets `Cache-Control: public, max-age=31536000, immutable`).

- `remotePatterns` is pinned to `pathname: "/blog/**"` — a bare hostname would make the
  optimizer an open proxy for the whole production bucket.
- `minimumCacheTTL` is one year. Keys are content-addressed, so a URL's bytes never change
  and the cold OSS fetch is paid once per variant per edge region, ever.
- WebP only. Sources are already WebP; AVIF would add a second billed transformation for
  single-digit-percent savings.
- `sizes` is mandatory on every non-fixed image, and exactly one image per route sets
  `priority`.

Vercel's optimizer is effectively the CDN for anything rendered through `next/image`. The
gap is images that bypass it — `og:image` in social unfurls and RSS enclosures hit raw OSS.
`og:image` deliberately uses the **raw OSS URL** (crawlers handle query-string image URLs
inconsistently). Putting Alibaba CDN in front of the bucket would close that gap; the
`immutable` object metadata is already the prerequisite.

---

## Deployment (Vercel)

1. Import the repo; framework preset Next.js. Build `next build`, output default.
2. **Pin the function region to `iad1`** — adjacent to the Alibaba `us-east-1` OSS/ECS
   region. Free, and the single biggest lever on ISR cold-miss TTFB.
3. Set the four environment variables per environment.
4. Add `blog.tokenplay.ai` as a domain.
5. Set `BLOG_SITE_URL` / `BLOG_REVALIDATE_SECRET` on the backend and append the new origin
   to `ALLOWED_ORIGINS`.
6. Verify: publish a post in the admin and confirm the feed updates in under 5 seconds.
7. Enable Vercel Analytics + Speed Insights. Add an uptime check on `GET /v1/blog?limit=1` —
   thanks to stale-serving, the API being down is *not* visible on the site.

No Edge runtime and no `middleware.ts`: every route is prerendered, so the Edge cold-start
advantage buys nothing while its constrained API surface costs flexibility.

---

## Categories

Four, fixed in code (`BLOG_CATEGORY` in `tokenplay-backend/src/constants/index.ts`):

| Slug | Label | Pill colour |
|---|---|---|
| `blog-post` | Blog Post | amber |
| `platform-updates` | Platform Updates | sky |
| `ama` | AMA | green |
| `podcasts` | Podcasts | violet |

There is no Categories collection and no admin CRUD for them — one object literal is
the single source of truth for slug, label and colour, and it is served to both the
admin dropdown and the public filter via `GET /v1/blog/categories`. Adding a category
is a one-line change plus a deploy.

The design defines three pill families; `violet` was added in the same construction
(light hue on a 10% tint of itself) so that four categories stay visually distinct —
with three, two would collide and the colour would stop carrying information.

**Renaming or removing a category orphans existing posts.** They keep rendering (the API
falls back to the raw slug) but the pill colour is wrong and the admin dropdown has
nothing to select. After any change to `BLOG_CATEGORY`:

```bash
cd ../../tokenplay-backend
npx ts-node --transpile-only scripts/migrate-blog-categories.ts          # dry run
npx ts-node --transpile-only scripts/migrate-blog-categories.ts --apply
```

## Notable decisions

- **Own palette.** The blog design is amber `#ffba3b` on `#0e0e12` with Space Grotesk — a
  different system from `tokenplay-frontend-v2` (yellow `#FCFC06` / cyan `#1CF9CF`, Chakra
  Petch). Copying that config would fight the design. shadcn/ui's semantic tokens are
  remapped onto this palette in `globals.css`, dark-only.
- **No `loading.tsx` on `/posts/[slug]`.** A loading file wraps the segment in Suspense;
  once the shell streams the 200 is committed, and `notFound()` then renders a **soft 404**.
  Measured and confirmed. Read the comment in that file before adding one.
- **Pagination uses `/page/[n]`, not `?page=`.** Reading `searchParams` is a dynamic API and
  would opt every feed page out of the Full Route Cache.
- **Prose and `clamp-2` styles are hand-rolled**, not `@tailwindcss/typography` — the body
  renders a known, sanitizer-restricted tag set, and the plugin would need overriding on
  nearly every element to match this palette.
- **Excerpt and reading time are computed on write**, in the backend. The list endpoint must
  not ship post bodies: that inflates payloads toward Vercel's ~2 MB Data Cache entry
  ceiling, at which point ISR silently stops working.
- **Slugs are locked after publish.** The alternative (`previousSlugs` + a 301 map + busting
  the old cache tag) is three moving parts to solve a problem we can forbid.

## Scripts

```bash
npm run dev      # dev server, Turbopack
npm run build    # production build — check the ○/●/ƒ table
npm start        # serve the production build
npm run lint     # eslint
npx prettier --write .
```
