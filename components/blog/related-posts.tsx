import Image from "next/image";
import Link from "next/link";
import { CategoryPill } from "./category-pill";
import { formatDate, toDateTimeAttr } from "@/lib/format";
import type { BlogPostListItem } from "@/lib/types";

/** Compact 3-up grid below a post. Same visual language as the feed card. */
export function RelatedPosts({ posts }: { posts: BlogPostListItem[] }) {
  if (posts.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-16">
      <h2 id="related-heading" className="font-display text-ink mb-5 text-xl font-bold">
        More from Tokenplay
      </h2>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => {
          const published = toDateTimeAttr(post.publishedAt);

          return (
            <li key={post.id}>
              <article className="group rounded-card bg-surface hover:border-brand/20 hover:bg-surface-hover relative flex h-full flex-col gap-3 border border-transparent p-4 transition-colors">
                <div className="rounded-thumb border-hairline relative aspect-[16/10] w-full overflow-hidden border">
                  <Image
                    src={post.featuredImage.url}
                    alt={post.featuredImage.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    placeholder={post.featuredImage.blurDataURL ? "blur" : "empty"}
                    blurDataURL={post.featuredImage.blurDataURL}
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <CategoryPill category={post.category} />
                  {published && (
                    <time dateTime={published} className="text-sand font-sans text-xs">
                      {formatDate(post.publishedAt)}
                    </time>
                  )}
                </div>

                <h3 className="font-display text-ink group-hover:text-brand text-base leading-snug font-bold transition-colors">
                  <Link
                    href={`/posts/${post.slug}`}
                    className="after:absolute after:inset-0 after:content-['']"
                  >
                    {post.title}
                  </Link>
                </h3>

                <p className="clamp-2 text-sand font-sans text-xs leading-relaxed">
                  {post.excerpt}
                </p>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
