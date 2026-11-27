import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site-config";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

/**
 * Normalizes Cloudinary / Unsplash image URLs to a compact JPEG suitable for Satori (next/og),
 * which does not support WebP or AVIF.
 */
export function toSatoriJpegUrl(src: string | null | undefined, width = 720, height = 960): string | null {
  if (!src || !/^https?:\/\//i.test(src)) return null;

  if (src.includes("res.cloudinary.com") && src.includes("/upload/")) {
    if (/\/upload\/w_\d+[^/]*\//.test(src)) {
      return src.replace(
        /\/upload\/w_\d+[^/]*\//,
        `/upload/w_${width},h_${height},c_fill,g_face,f_jpg,q_85/`
      );
    }
    return src.replace("/upload/", `/upload/w_${width},h_${height},c_fill,g_face,f_jpg,q_85/`);
  }

  if (src.includes("images.unsplash.com")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("h", String(height));
    url.searchParams.set("fit", "crop");
    url.searchParams.set("crop", "faces,center");
    url.searchParams.set("fm", "jpg");
    url.searchParams.set("q", "85");
    return url.toString();
  }

  return src;
}

/**
 * Pre-fetches the portrait as a base64 data URI with a strict timeout so link-preview
 * generation never fails or hangs when remote image CDNs are slow or unavailable.
 */
export async function fetchPortraitDataUrl(rawUrl: string | null | undefined): Promise<string | null> {
  const safeUrl = toSatoriJpegUrl(rawUrl);
  if (!safeUrl) return null;

  try {
    const res = await fetch(safeUrl, {
      signal: AbortSignal.timeout(3500),
      headers: { Accept: "image/jpeg,image/png" },
    });
    if (!res.ok) return null;

    const contentType = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (!["image/jpeg", "image/jpg", "image/png", "image/gif"].includes(contentType)) {
      return null;
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    return `data:${contentType};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

interface OgCardProps {
  eyebrow: string;
  headline: string;
  subtitle: string;
  footerLeft: string;
  footerRight: string;
  portraitDataUrl: string | null;
  portraitCaption?: string | null;
}

export function renderOgCard({
  eyebrow,
  headline,
  subtitle,
  footerLeft,
  footerRight,
  portraitDataUrl,
  portraitCaption,
}: OgCardProps): ImageResponse {
  const hostname = siteConfig.siteUrl.replace(/^https?:\/\//i, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          justifyContent: "space-between",
          backgroundColor: "#0A0A0A",
          backgroundImage:
            "radial-gradient(circle at 18% 18%, rgba(37, 99, 235, 0.22), transparent 52%), radial-gradient(circle at 85% 88%, rgba(246, 242, 230, 0.06), transparent 45%)",
          color: "#F6F2E6",
          padding: "52px 56px",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* Left editorial column */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: portraitDataUrl ? "61%" : "100%",
            paddingRight: portraitDataUrl ? "40px" : "0px",
          }}
        >
          {/* Top badge */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "8px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(59, 130, 246, 0.35)",
                backgroundColor: "rgba(37, 99, 235, 0.14)",
                fontSize: "15px",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#93C5FD",
                fontWeight: 600,
              }}
            >
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  backgroundColor: "#3B82F6",
                }}
              />
              <span>{eyebrow}</span>
            </div>

            {!portraitDataUrl && (
              <span
                style={{
                  fontSize: "15px",
                  letterSpacing: "0.16em",
                  color: "#A8A29E",
                  textTransform: "uppercase",
                }}
              >
                {hostname}
              </span>
            )}
          </div>

          {/* Center headline & description */}
          <div style={{ display: "flex", flexDirection: "column", gap: "18px", marginTop: "12px" }}>
            <div
              style={{
                fontSize: portraitDataUrl ? "66px" : "78px",
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 0.96,
                color: "#F6F2E6",
                textTransform: "uppercase",
              }}
            >
              {headline}
            </div>
            <div
              style={{
                fontSize: "25px",
                lineHeight: 1.42,
                color: "#D6D1C4",
                fontWeight: 400,
                maxWidth: portraitDataUrl ? "630px" : "920px",
              }}
            >
              {subtitle}
            </div>
          </div>

          {/* Bottom metadata bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(255, 255, 255, 0.12)",
              paddingTop: "20px",
              fontSize: "16px",
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#A8A29E",
            }}
          >
            <span>{footerLeft}</span>
            <span style={{ color: "#93C5FD", fontWeight: 600 }}>{footerRight}</span>
          </div>
        </div>

        {/* Right framed portrait */}
        {portraitDataUrl ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "39%",
              height: "100%",
              borderRadius: "20px",
              overflow: "hidden",
              border: "1px solid rgba(255, 255, 255, 0.16)",
              backgroundColor: "#141414",
              position: "relative",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.6)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portraitDataUrl}
              alt={portraitCaption || siteConfig.brandName}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center top",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: "16px 18px",
                backgroundImage: "linear-gradient(to top, rgba(10, 10, 10, 0.88), rgba(10, 10, 10, 0))",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "13px",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(246, 242, 230, 0.9)",
              }}
            >
              <span>{portraitCaption || "Selected Frame"}</span>
              <span style={{ color: "#93C5FD" }}>{hostname}</span>
            </div>
          </div>
        ) : null}
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
