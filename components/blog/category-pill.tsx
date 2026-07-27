import { cn } from "@/lib/utils";
import type { BlogCategory, BlogCategoryColor } from "@/lib/types";

/**
 * Pill families. The colour comes from the API — the backend owns the
 * category → colour mapping — so adding a category needs no change here; only
 * adding a new *colour* does.
 */
const PILL_STYLES: Record<BlogCategoryColor, string> = {
  amber: "bg-pill-amber-bg text-pill-amber",
  sky: "bg-pill-sky-bg text-pill-sky",
  green: "bg-pill-green-bg text-pill-green",
  violet: "bg-pill-violet-bg text-pill-violet",
};

interface CategoryPillProps {
  category: BlogCategory;
  className?: string;
}

export function CategoryPill({ category, className }: CategoryPillProps) {
  return (
    <span
      className={cn(
        // 10px / 15px, 1px tracking, uppercase, 8px radius, px-2 py-1 — Figma 2063:9438
        "rounded-pill inline-flex shrink-0 items-center px-2 py-1 font-sans text-[10px] leading-[15px] font-semibold tracking-[1px] uppercase",
        PILL_STYLES[category.color] ?? PILL_STYLES.amber,
        className
      )}
    >
      {category.label}
    </span>
  );
}
