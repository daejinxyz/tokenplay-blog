"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { BlogCategory } from "@/lib/types";

interface CategoryNavProps {
  categories: BlogCategory[];
  className?: string;
  onNavigate?: () => void;
}

/**
 * Category filter.
 *
 * Navigates to /category/<slug> rather than filtering in place: each filtered
 * view is then prerendered static HTML with its own canonical URL that Google
 * can index, instead of a client-side state change on one page.
 *
 * Client-only because it needs `usePathname` for the active state.
 */
export function CategoryNav({ categories, className, onNavigate }: CategoryNavProps) {
  const pathname = usePathname();

  const items = [
    { slug: "", label: "All", href: "/" },
    ...categories.map((c) => ({
      slug: c.slug,
      label: c.label,
      href: `/category/${c.slug}`,
    })),
  ];

  return (
    <nav aria-label="Post categories" className={cn("items-center gap-1", className)}>
      {items.map((item) => {
        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-1.5 font-sans text-xs font-medium tracking-tight whitespace-nowrap uppercase transition-colors",
              isActive ? "bg-amber/10 text-amber" : "text-sand hover:text-ink hover:bg-white/5"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
