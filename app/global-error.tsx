"use client";

/**
 * Catches a crash in the root layout itself, which `error.tsx` cannot. It must
 * render its own <html>/<body> because the layout that normally provides them
 * is the thing that failed — so no shared components or fonts are available here.
 */
export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  // Root-layout failures are otherwise invisible — there is no boundary above this.
  console.error("Blog root layout error:", error);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          background: "#0e0e12",
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: "1rem",
        }}
      >
        <h1 style={{ fontSize: "1.5rem", margin: 0 }}>Something went wrong</h1>
        <p style={{ color: "#d6c4ad", margin: 0, fontSize: "0.875rem" }}>
          The page failed to load. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            background: "#fcfc06",
            color: "#0e0e12",
            border: "none",
            borderRadius: "999px",
            padding: "0.5rem 1.25rem",
            fontSize: "0.875rem",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
