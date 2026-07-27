import { ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const SOCIALS = [
  { href: "https://x.com/TokenplayAI", src: "/socials/x.svg", label: "Tokenplay on X" },
  {
    href: "https://t.me/OfficialTokenPlayAI",
    src: "/socials/tg.svg",
    label: "Tokenplay on Telegram",
  },
];

const LINKS = [
  { label: "App", href: "https://app.tokenplay.ai" },
  { label: "RSS", href: "/rss.xml" },
];

/**
 * Compact footer in the blog's palette.
 *
 * Not a port of frontend-v2's footer: that one has a full-bleed #FFFA01 band and
 * renders its links as plain <div>s with no hrefs, plus an early return that
 * hides it on all but two routes. Real links matter here — a public site with no
 * footer navigation is an SEO and UX liability.
 */
export function SiteFooter() {
  return (
    <footer className="border-hairline bg-canvas mt-20 border-t">
      <div className="mx-auto flex w-full max-w-360 flex-col gap-6 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="Tokenplay Blog — home">
            <Image
              src="/tpo-logo.svg"
              alt="Tokenplay"
              width={65}
              height={34}
              className="h-8 w-auto opacity-90"
            />
          </Link>
          <p className="text-sand/70 font-sans text-xs leading-relaxed">
            AI Entertainment Ecosystem built for creators, scaled by AI.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              target="_blank"
              className="text-sand hover:text-amber font-sans text-xs font-medium transition-colors flex items-center gap-2"
            > 
              <ExternalLink size={14}/>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {SOCIALS.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className="opacity-70 transition-opacity hover:opacity-100"
            >
              <Image src={social.src} alt="" width={20} height={20} className="h-5 w-5" />
            </a>
          ))}
        </div>
      </div>

      <div className="border-hairline border-t px-4 py-5 md:px-8">
        <p className="text-sand/60 mx-auto max-w-360 font-sans text-xs">
          © {new Date().getFullYear()} Tokenplay. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
