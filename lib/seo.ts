import type { Metadata } from "next";
import type { BlogPostDetail, BlogPostListItem } from "./types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
  /\/$/,
  ""
);

export const SITE_NAME = "Tokenplay Blog";
export const SITE_TAGLINE =
  "AI Entertainment Ecosystem built for creators, scaled by AI.";

export const absoluteUrl = (path: string): string =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * OG image URL for a post.
 *
 * Uses the RAW OSS URL rather than routing through /_next/image: social
 * crawlers are inconsistent about query-string image URLs, and unfurl latency
 * is not user-facing. Falls back to the generated route-level OG image.
 */
export function ogImageFor(post: BlogPostDetail | BlogPostListItem): string {
  const seoOverride = "seo" in post ? post.seo?.ogImageUrl : undefined;
  return seoOverride || post.featuredImage?.url || absoluteUrl("/opengraph-image");
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  /** Omit to inherit the site-wide OG image. */
  image?: string;
  noIndex?: boolean;
}

/** Shared shape for list-ish pages (feed, category, tag, search). */
export function buildPageMetadata({
  title,
  description,
  path,
  image,
  noIndex,
}: PageMetaInput): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    // Self-referencing canonical on every page, including /page/[n].
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export function buildPostMetadata(post: BlogPostDetail): Metadata {
  const url = post.seo?.canonicalUrl || absoluteUrl(`/posts/${post.slug}`);
  const title = post.seo?.title || post.title;
  const description = post.seo?.description || post.excerpt;
  const image = ogImageFor(post);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      title,
      description,
      url,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      authors: [post.author.name],
      section: post.category.label,
      tags: post.tags,
      images: [{ url: image, alt: post.featuredImage.alt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/** JSON-LD for a post. Rendered as a <script type="application/ld+json">. */
export function postJsonLd(post: BlogPostDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: [ogImageFor(post)],
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt,
    author: { "@type": "Person", name: post.author.name },
    publisher: {
      "@type": "Organization",
      name: "Tokenplay",
      logo: { "@type": "ImageObject", url: absoluteUrl("/tpo-logo.svg") },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": post.seo?.canonicalUrl || absoluteUrl(`/posts/${post.slug}`),
    },
    articleSection: post.category.label,
    keywords: post.tags.join(", "),
    timeRequired: `PT${post.readingTime}M`,
  };
}

export function blogJsonLd(posts: BlogPostListItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: SITE_NAME,
    description: SITE_TAGLINE,
    url: SITE_URL,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      url: absoluteUrl(`/posts/${post.slug}`),
      datePublished: post.publishedAt ?? undefined,
      author: { "@type": "Person", name: post.author.name },
    })),
  };
}

export function breadcrumbJsonLd(trail: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}
