/**
 * Structured data. Server-rendered so crawlers see it in the initial HTML.
 *
 * The payload is built from our own API data, never user input, and JSON.stringify
 * escapes the quotes — but `<` is escaped explicitly because a `</script>` inside
 * any string value would otherwise close the tag early.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
