import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getPost, getSlugsForBuild } from "@/lib/api";
import { CategoryPill } from "@/components/blog/category-pill";
import { HeroBanner } from "@/components/blog/hero-banner";
import { PostBody } from "@/components/blog/post-body";
import { RelatedPosts } from "@/components/blog/related-posts";
import { JsonLd } from "@/components/json-ld";
import { formatDate, toDateTimeAttr } from "@/lib/format";
import { breadcrumbJsonLd, buildPostMetadata, postJsonLd } from "@/lib/seo";

/**
 * Published posts change rarely, so an hour is a safe backstop behind the
 * publish webhook. Literal, because Next statically analyses this export.
 */
export const revalidate = 3600;

/*
 * DO NOT add a loading.tsx to this segment.
 *
 * A loading file wraps the segment in a Suspense boundary, and once that shell
 * has streamed the 200 status is already committed — so `notFound()` below then
 * renders the 404 page with a 200 status. Measured: with loading.tsx present,
 * /posts/<unknown> and unpublished drafts both returned 200; without it they
 * correctly return 404.
 *
 * Soft-404s are actively harmful here: crawlers keep deleted and unpublished
 * posts in the index and read the page as real content. A cold-render skeleton
 * is not worth that, especially as it only ever appears for a post outside the
 * prerendered 50.
 */

/**
 * Prerender the newest 50 posts and generate the long tail on first request.
 *
 * `dynamicParams` is left at its default (true) deliberately: setting it false
 * would make any post published after the last deploy 404 until someone
 * redeployed. getSlugsForBuild never throws — an uncaught error here fails the
 * entire build, so a backend outage must degrade to on-demand rendering rather
 * than block a release.
 */
export async function generateStaticParams() {
  const slugs = await getSlugsForBuild(50);
  return slugs.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  // Identical call to the page body below, so Next's per-request memoization
  // collapses both into a single upstream request.
  const post = await getPost(slug);
  if (!post) return { title: "Post not found", robots: { index: false, follow: false } };
  return buildPostMetadata(post);
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);

  // A real 404, not a soft empty state.
  if (!post) notFound();

  const published = toDateTimeAttr(post.publishedAt);

  return (
    <>
      <JsonLd data={postJsonLd(post)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Blog", path: "/" },
          { name: post.category.label, path: `/category/${post.category.slug}` },
          { name: post.title, path: `/posts/${post.slug}` },
        ])}
      />

      <HeroBanner
        src={post.featuredImage.url}
        alt={post.featuredImage.alt}
        blurDataURL={post.featuredImage.blurDataURL}
      />

      <div className="mx-auto w-full max-w-[900px] px-4 md:px-8">
        <article className="-mt-16 md:-mt-24">
          {/* Same glass treatment as the feed header card, so the detail view
              reads as part of the same system. */}
          <header className="rounded-card border-amber/10 bg-glass flex flex-col gap-4 border p-5 backdrop-blur-[6px] md:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryPill category={post.category} />
              {published && (
                <time dateTime={published} className="text-sand font-sans text-xs leading-4">
                  {formatDate(post.publishedAt)}
                </time>
              )}
              <span aria-hidden className="text-sand/40">
                ·
              </span>
              <span className="text-sand/70 font-sans text-xs leading-4">
                {post.readingTime} min read
              </span>
            </div>

            <h1 className="font-display text-ink text-2xl leading-tight font-bold md:text-4xl">
              {post.title}
            </h1>

            <p className="text-sand font-sans text-sm leading-relaxed">{post.excerpt}</p>

            <p className="text-sand/70 font-sans text-xs">
              By <span className="text-ink">{post.author.name}</span>
            </p>
          </header>

          <div className="mt-10">
            <PostBody html={post.content} />
          </div>

          {post.tags.length > 0 && (
            <div className="border-hairline mt-10 flex flex-wrap items-center gap-2 border-t pt-6">
              <span className="text-sand/60 font-sans text-xs">Tags</span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tag/${encodeURIComponent(tag)}`}
                  className="rounded-pill border-hairline text-sand hover:border-brand/40 hover:text-brand border px-2.5 py-1 font-sans text-xs transition-colors"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          <RelatedPosts posts={post.related} />

          <Link
            href="/"
            className="text-sand hover:text-brand mt-12 inline-flex items-center gap-1.5 font-sans text-sm font-medium transition-colors"
          >
            <ChevronLeft size={16} aria-hidden />
            Back to all posts
          </Link>
        </article>
      </div>
    </>
  );
}
