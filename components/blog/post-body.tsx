/**
 * Renders a post body.
 *
 * `dangerouslySetInnerHTML` is safe here specifically because the HTML was
 * sanitized against an allowlist on the way INTO the database (see
 * sanitizeBlogHtml in tokenplay-backend/src/utils/blogContent.ts) rather than on
 * the way out. Sanitizing on write means the stored value is already the trusted
 * value, so every consumer — this page, RSS, the admin preview — gets the same
 * guarantee without each having to remember to sanitize.
 */
export function PostBody({ html }: { html: string }) {
  return <div className="prose-blog max-w-none" dangerouslySetInnerHTML={{ __html: html }} />;
}
