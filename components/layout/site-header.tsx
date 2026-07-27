import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/api";
import { CategoryNav } from "./category-nav";
import { MobileNav } from "./mobile-nav";
import { SearchBox } from "@/components/blog/search-box";

/**
 * The Figma frame has no site chrome, so this is built from the blog's own
 * tokens rather than ported from tokenplay-frontend-v2 — that navbar is black
 * with #FCFC06 hovers and Chakra Petch, which clashes with the amber design.
 *
 * A Server Component: the category list is fetched and cached, and the only
 * interactive parts (mobile drawer, search) are isolated client islands.
 */
export async function SiteHeader() {
  const categories = await getCategories();

  return (
    <header className="border-hairline bg-canvas/80 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center gap-4 px-4 md:px-8">
        <Link
          href="/"
          className="shrink-0 transition-opacity hover:opacity-80"
          aria-label={`Tokenplay Blog — home`}
        >
          <Image
            src="/tpo-logo.svg"
            alt="Tokenplay"
            width={65}
            height={34}
            priority
            className="h-[30px] w-auto"
          />
        </Link>

        <span className="font-display text-sand hidden text-sm font-medium tracking-tight sm:inline">
          Blog
        </span>

        <CategoryNav categories={categories} className="ml-4 hidden lg:flex" />

        <div className="ml-auto flex items-center gap-2">
          <SearchBox className="hidden sm:block" />
          <MobileNav categories={categories} />
        </div>
      </div>
    </header>
  );
}
