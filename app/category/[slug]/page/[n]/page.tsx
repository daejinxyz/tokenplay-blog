import { notFound } from "next/navigation";
import { FeedPage } from "@/components/blog/feed-page";
import { getCategories, getTotalPages } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo";

export const revalidate = 300;

/**
 * Prerender page 2..N for every category.
 *
 * One request per category to learn its page count. That is a handful of calls
 * at build time against a fixed, single-digit category set — cheap enough to be
 * worth having every filtered page as static HTML.
 */
export async function generateStaticParams() {
  try {
    const categories = await getCategories();

    const perCategory = await Promise.all(
      categories.map(async (category) => {
        const totalPages = await getTotalPages(category.slug);
        return Array.from({ length: Math.max(totalPages - 1, 0) }, (_, index) => ({
          slug: category.slug,
          n: String(index + 2),
        }));
      })
    );

    return perCategory.flat();
  } catch {
    return [];
  }
}

type Props = { params: Promise<{ slug: string; n: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug, n } = await params;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);
  if (!category) return { title: "Category not found", robots: { index: false, follow: false } };

  return buildPageMetadata({
    title: `${category.label} — Page ${n} — Tokenplay Blog`,
    description: `The latest ${category.label} news and updates from the Tokenplay ecosystem.`,
    path: `/category/${category.slug}/page/${n}`,
  });
}

export default async function CategoryPaginated({ params }: Props) {
  const { slug, n } = await params;
  const page = Number(n);
  if (!Number.isInteger(page) || page < 2) notFound();

  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  return (
    <FeedPage
      title={category.label}
      description={`The latest ${category.label} news and updates from the Tokenplay ecosystem.`}
      page={page}
      category={category.slug}
      basePath={`/category/${category.slug}`}
    />
  );
}
