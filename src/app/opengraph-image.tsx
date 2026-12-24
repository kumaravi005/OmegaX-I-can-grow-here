import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "OmegaX — Look Beyond Limits";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px 84px",
          background:
            "radial-gradient(circle at 85% 20%, rgba(244,91,38,0.28), transparent 45%), #060608",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontSize: 56,
            fontWeight: 900,
            letterSpacing: "-0.04em",
            marginBottom: 18,
          }}
        >
          <span>Omega</span>
          <span style={{ color: "#D12052" }}>X</span>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 72,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1.06,
            marginBottom: 22,
          }}
        >
          <span>Build a Future</span>
          <span style={{ color: "#F8DE22" }}>Without Limits</span>
        </div>

        <div
          style={{
            fontSize: 28,
            color: "#a1a1aa",
            maxWidth: 820,
            lineHeight: 1.4,
          }}
        >
          1-on-1 mentorship &amp; structured accountability for Class 8–12 students from small towns.
        </div>

        <div
          style={{
            marginTop: 40,
            display: "flex",
            alignItems: "center",
            gap: 20,
            fontSize: 22,
            fontWeight: 700,
            color: "#F45B26",
          }}
        >
          <span>LOOK BEYOND LIMITS</span>
          <span style={{ color: "#3f3f46" }}>•</span>
          <span style={{ color: "#e4e4e7" }}>CBSE &amp; BSEB</span>
          <span style={{ color: "#3f3f46" }}>•</span>
          <span style={{ color: "#F8DE22" }}>Free Discovery Week</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
