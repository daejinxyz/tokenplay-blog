/**
 * Date formatting with a FIXED timezone.
 *
 * Not cosmetic: the feed is prerendered on a UTC server and hydrated in the
 * reader's timezone. Letting the runtime pick would render "5 Jan 2024" on the
 * server and "4 Jan 2024" in a UTC-5 browser — a React hydration mismatch on
 * every card, and a date that disagrees with the one in the sitemap.
 */
const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "5 Jan 2024" — matches the Figma meta row. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return DATE_FORMAT.format(date);
}

/** `datetime` attribute for <time>: machine-readable, always UTC. */
export function toDateTimeAttr(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}
