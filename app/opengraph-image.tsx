import { ImageResponse } from "next/og";

export const alt = "Tokenplay Blog — Ecosystem News & Updates";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Site-wide social card, and the fallback for any post without a featured image.
 *
 * Generated rather than a committed PNG so the copy stays in one place. Uses
 * system fonts only — fetching Space Grotesk here would add a network dependency
 * to image generation for a difference nobody sees in a 1200x630 unfurl.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "linear-gradient(135deg, #0e0e12 0%, #1a1509 55%, #0e0e12 100%)",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          fontSize: 22,
          letterSpacing: 4,
          textTransform: "uppercase",
          color: "#ffba3b",
          fontWeight: 600,
        }}
      >
        Tokenplay Blog
      </div>

      <div
        style={{
          marginTop: 28,
          fontSize: 76,
          lineHeight: 1.1,
          fontWeight: 700,
          color: "#ffffff",
        }}
      >
        Ecosystem News &amp; Updates
      </div>

      <div style={{ marginTop: 32, fontSize: 30, color: "#d6c4ad", lineHeight: 1.4 }}>
        AI Entertainment Ecosystem built for creators, scaled by AI.
      </div>

      <div
        style={{
          marginTop: 48,
          width: 140,
          height: 8,
          borderRadius: 999,
          background: "#fcfc06",
        }}
      />
    </div>,
    size
  );
}
