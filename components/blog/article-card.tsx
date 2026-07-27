import Image from "next/image";
import Link from "next/link";
import { CategoryPill } from "./category-pill";
import { formatDate, toDateTimeAttr } from "@/lib/format";
import type { BlogPostListItem } from "@/lib/types";

interface ArticleCardProps {
  post: BlogPostListItem;
  /**
   * The first card on the feed carries the LCP image. Exactly one image per
   * route should set this — more than one un-prioritises all of them.
   */
  priority?: boolean;
}

/**
 * Feed row — Figma 2063:9432.
 *
 * A Server Component with no JS: the hover state (solid #131317 fill plus a
 * 20% brand-yellow border, per the "Article 2" variant in the design) is pure
 * CSS on the group, so this ships zero bytes of client script.
 *
 * Desktop matches the design exactly (192px thumbnail beside the text, 25px
 * padding, 24px gap). Below `md` it stacks, since a 192px-wide thumbnail next to
 * text does not survive a 375px viewport.
 */
export function ArticleCard({ post, priority = false }: ArticleCardProps) {
  const href = `/posts/${post.slug}`;
  const published = toDateTimeAttr(post.publishedAt);

  return (
    <article className="group rounded-card bg-surface hover:border-brand/20 hover:bg-surface-hover relative border border-transparent p-4 transition-colors duration-200 md:p-[25px]">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
        <div className="rounded-thumb border-hairline relative aspect-[16/10] w-full overflow-hidden border md:aspect-auto md:h-auto md:w-[192px] md:self-stretch">
          <Image
            src={post.featuredImage.url}
            alt={post.featuredImage.alt}
            fill
            // Without `sizes` Next assumes 100vw and can serve a 3840px variant
            // into a 192px slot — bandwidth and billed transformations both.
            sizes="(min-width: 768px) 192px, 100vw"
            priority={priority}
            placeholder={post.featuredImage.blurDataURL ? "blur" : "empty"}
            blurDataURL={post.featuredImage.blurDataURL}
            className="object-cover"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-3 md:gap-4">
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

          <div className="flex flex-col gap-2">
            <h2 className="font-display text-ink group-hover:text-brand text-lg leading-tight font-bold transition-colors md:text-2xl md:leading-[30px]">
              {/* Stretched link: the whole card is clickable, but the accessible
                  name stays the title and there is only one tab stop. */}
              <Link href={href} className="after:absolute after:inset-0 after:content-['']">
                {post.title}
              </Link>
            </h2>

            <p className="clamp-2 text-sand font-sans text-sm leading-[22.75px]">{post.excerpt}</p>
          </div>
        </div>
      </div>
    </article>
  );
}
