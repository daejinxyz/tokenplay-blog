"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBoxProps {
  className?: string;
  /**
   * Prefill, passed in rather than read with `useSearchParams`.
   *
   * That hook would be a dynamic API in a component rendered by the root
   * layout, forcing a client-side-rendering bailout on every otherwise-static
   * page in the site. The /search route knows its own query and hands it down.
   */
  defaultValue?: string;
}

/**
 * Navigates to /search?q=… rather than filtering inline. Search results are
 * noindex and inherently uncacheable, so they live on their own route and
 * everything else stays static.
 */
export function SearchBox({ className, defaultValue = "" }: SearchBoxProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const query = value.trim();
    if (query.length < 3) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
  };

  return (
    <form role="search" onSubmit={onSubmit} className={cn("relative", className)}>
      <label htmlFor="site-search" className="sr-only">
        Search posts
      </label>
      <Search
        size={14}
        aria-hidden
        className="text-sand/60 pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
      />
      <input
        id="site-search"
        type="search"
        name="q"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search"
        // 3 chars is also enforced server-side before the text index is touched.
        minLength={3}
        className="border-hairline text-ink placeholder:text-sand/50 focus:border-brand/40 h-8 w-full rounded-full border bg-white/[0.03] pr-3 pl-8 font-sans text-xs transition-colors hover:border-white/10 focus:outline-none sm:w-[180px]"
      />
    </form>
  );
}
