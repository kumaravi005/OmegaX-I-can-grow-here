import { ImageResponse } from "next/og";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ size: string }> }
) {
  const { size: rawSize } = await context.params;
  const dimension = rawSize === "512" ? 512 : rawSize === "192" ? 192 : null;

  if (!dimension) {
    return NextResponse.json({ error: "Unsupported icon size" }, { status: 400 });
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F8DE22",
          borderRadius: Math.round(dimension * 0.2),
          fontFamily: "sans-serif",
          fontWeight: 900,
          letterSpacing: "-0.06em",
          fontSize: Math.round(dimension * 0.44),
          color: "#060608",
        }}
      >
        <span>O</span>
        <span style={{ color: "#D12052" }}>X</span>
      </div>
    ),
    { width: dimension, height: dimension }
  );
}
