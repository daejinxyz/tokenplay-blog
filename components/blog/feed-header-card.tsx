import Image from "next/image";

interface FeedHeaderCardProps {
  title: string;
  description: string;
  /** Rendered as the page's h1 on the feed; a plain heading elsewhere. */
  as?: "h1" | "h2";
}

/**
 * Glass header card that overlaps the banner — Figma 2063:9424.
 *
 * Design values: rgba(31,31,35,0.6) fill, 6px backdrop blur, a 10%-amber
 * hairline, 24px radius, 33px padding, 40px gap, 48/48 Space Grotesk Bold title.
 */
export function FeedHeaderCard({ title, description, as: Heading = "h1" }: FeedHeaderCardProps) {
  return (
    <div className="rounded-card border-amber/10 bg-glass flex items-center gap-5 border p-5 backdrop-blur-[6px] md:gap-10 md:p-6">
      <Image
        src="/tpo-logo.svg"
        alt=""
        width={100}
        height={52}
        priority
        className="hidden h-13 w-25 shrink-0 sm:block"
      />
      <div className="flex min-w-0 flex-col gap-2">
        <Heading className="font-display text-ink text-3xl leading-tight font-bold md:text-5xl md:leading-12">
          {title}
        </Heading>
        <p className="text-sand font-sans text-sm leading-relaxed font-medium md:text-base md:leading-6">
          {description}
        </p>
      </div>
    </div>
  );
}
