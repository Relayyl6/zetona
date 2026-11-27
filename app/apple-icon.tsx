import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0A0A0A",
          backgroundImage:
            "radial-gradient(circle at 25% 25%, rgba(37, 99, 235, 0.3), transparent 65%)",
          color: "#F6F2E6",
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderRadius: "36px",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontSize: 96,
            fontWeight: 900,
            letterSpacing: "-0.04em",
          }}
        >
          <span>Z</span>
          <span
            style={{
              width: "18px",
              height: "18px",
              borderRadius: "999px",
              backgroundColor: "#3B82F6",
              marginLeft: "4px",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
