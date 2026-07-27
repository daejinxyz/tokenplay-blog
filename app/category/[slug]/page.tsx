import { notFound } from "next/navigation";
import { FeedPage } from "@/components/blog/feed-page";
import { getCategories } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

/**
 * The category set is fixed and small, so every category page is prerendered.
 * A slug outside the set 404s rather than rendering an empty feed.
 */
export async function generateStaticParams() {
  try {
    const categories = await getCategories();
    return categories.map((category) => ({ slug: category.slug }));
  } catch {
    return [];
  }
}

type Props = { params: Promise<{ slug: string }> };

async function resolveCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const category = await resolveCategory(slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };

  return buildPageMetadata({
    title: `${category.label} — Tokenplay Blog`,
    description: `The latest ${category.label} news and updates from the Tokenplay ecosystem.`,
    path: `/category/${category.slug}`,
  });
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await resolveCategory(slug);
  if (!category) notFound();

  return (
    <FeedPage
      title={category.label}
      description={`The latest ${category.label} news and updates from the Tokenplay ecosystem.`}
      page={1}
      category={category.slug}
      basePath={`/category/${category.slug}`}
    />
  );
}
