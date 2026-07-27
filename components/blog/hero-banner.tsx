import Image from "next/image";
import heroBanner from "@/public/hero-banner.webp";

interface HeroBannerProps {
  /** Overrides the default cinematic banner — used by the post detail hero. */
  src?: string;
  alt?: string;
  blurDataURL?: string;
  priority?: boolean;
}

/**
 * 400px cinematic banner with a gradient fade into the page — Figma 2063:9405.
 *
 * The gradient is a CSS layer rather than baked into the image so it still
 * lands exactly on the canvas colour at any viewport height (240px on mobile,
 * 400px on desktop).
 */
export function HeroBanner({ src, alt = "", blurDataURL, priority = true }: HeroBannerProps) {
  return (
    <div className="relative h-60 w-full overflow-hidden md:h-75">
      <Image
        src={src ?? heroBanner}
        alt={alt}
        fill
        priority={priority}
        sizes="100vw"
        placeholder={blurDataURL ? "blur" : undefined}
        blurDataURL={blurDataURL}
        className="object-cover object-center"
      />
      {/* from 60% transparent → canvas, matching the design's gradient stop */}
      <div
        aria-hidden
        className="to-canvas absolute inset-0 bg-linear-to-b from-transparent from-60%"
      />
    </div>
  );
}
