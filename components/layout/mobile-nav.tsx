"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { CategoryNav } from "./category-nav";
import { SearchBox } from "@/components/blog/search-box";
import type { BlogCategory } from "@/lib/types";

/**
 * Mobile drawer. Hand-rolled rather than shadcn's Sheet: this needs a button, a
 * panel, Escape-to-close and a focus return — about fifteen lines — and pulling
 * a dialog primitive in for it would ship more JS than the whole page needs.
 */
export function MobileNav({ categories }: { categories: BlogCategory[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on route change so the drawer never survives a navigation.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    // Stop the page scrolling behind the drawer.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Close menu" : "Open menu"}
        className="text-sand hover:text-ink rounded-md p-2 transition-colors lg:hidden"
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
      </button>

      {open && (
        <div
          id="mobile-nav-panel"
          className="border-hairline bg-canvas/98 fixed inset-x-0 top-[60px] z-30 border-b px-4 pt-4 pb-6 backdrop-blur-lg lg:hidden"
        >
          <SearchBox className="mb-4 sm:hidden" />
          <CategoryNav
            categories={categories}
            className="flex flex-wrap gap-2"
            onNavigate={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}
