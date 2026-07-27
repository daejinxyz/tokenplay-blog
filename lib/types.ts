/** Mirrors the DTOs in tokenplay-backend/src/services/blog.service.ts. */

/** Must stay in sync with BlogCategoryColor in the backend's constants. */
export type BlogCategoryColor = "amber" | "sky" | "green" | "violet";

export interface BlogCategory {
  slug: string;
  label: string;
  color: BlogCategoryColor;
}

export interface FeaturedImage {
  url: string;
  alt: string;
  width?: number;
  height?: number;
  blurDataURL?: string;
}

export interface BlogAuthor {
  name: string;
  avatarUrl?: string;
}

/** Feed-card shape. Has no `content` — the list endpoint does not send bodies. */
export interface BlogPostListItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: BlogCategory;
  tags: string[];
  featuredImage: FeaturedImage;
  readingTime: number;
  publishedAt: string | null;
  author: BlogAuthor;
}

export interface BlogPostSeo {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
}

export interface BlogPostDetail extends BlogPostListItem {
  content: string;
  seo: BlogPostSeo;
  updatedAt: string;
  related: BlogPostListItem[];
}

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface SitemapEntry {
  slug: string;
  updatedAt: string;
  publishedAt: string | null;
}
