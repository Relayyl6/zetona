import { describe, it, expect } from "vitest";
import { resolveSiteUrl, siteConfig } from "@/lib/site-config";
import { buildRootMetadata, buildPageMetadata, truncateDescription } from "@/lib/seo/metadata";
import { toSatoriJpegUrl } from "@/lib/seo/og-image";
import { buildLocalBusinessJsonLd } from "@/lib/seo/jsonld";

describe("Metadata & Link Preview configuration", () => {
  it("resolves live deployment URL on Vercel instead of localhost or dead workers.dev", () => {
    expect(resolveSiteUrl({})).toBe("https://zetona.vercel.app");

    expect(
      resolveSiteUrl({
        VERCEL: "1",
        NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
        VERCEL_PROJECT_PRODUCTION_URL: "zetona.vercel.app",
      })
    ).toBe("https://zetona.vercel.app");

    expect(
      resolveSiteUrl({
        VERCEL: "1",
        NEXT_PUBLIC_SITE_URL: "https://zetona.studio/",
        VERCEL_PROJECT_PRODUCTION_URL: "zetona.vercel.app",
      })
    ).toBe("https://zetona.studio");
  });

  it("produces complete root metadata with OpenGraph, Twitter summary_large_image, and canonical base", () => {
    const root = buildRootMetadata();
    expect(root.metadataBase?.toString()).toContain(siteConfig.siteUrl);
    expect((root.openGraph as any)?.type).toBe("website");
    expect(root.openGraph?.siteName).toBe(siteConfig.brandName);
    expect(root.openGraph?.locale).toBe("en_NG");
    expect(root.openGraph?.title).toBe(siteConfig.defaultTitle);
    expect(root.openGraph?.description).toBe(siteConfig.defaultDescription);
    expect((root.twitter as any)?.card).toBe("summary_large_image");
    expect(root.twitter?.title).toBe(siteConfig.defaultTitle);
    expect((root.openGraph?.images as any)?.[0]?.url).toBe("/og.jpg");
    expect((root.openGraph?.images as any)?.[0]?.type).toBe("image/jpeg");
    expect((root.twitter?.images as any)?.[0]?.url).toBe("/og.jpg");
    expect(root.manifest).toBe("/manifest.webmanifest");
  });

  it("preserves full OpenGraph and Twitter fields on child pages without shallow-wipeout", () => {
    const homeMeta = buildPageMetadata({
      title: siteConfig.defaultTitle,
      description: siteConfig.defaultDescription,
      path: "/",
      absoluteTitle: true,
    });
    expect((homeMeta.openGraph?.images as any)?.[0]?.url).toBe("/og.jpg");
    expect((homeMeta.twitter?.images as any)?.[0]?.url).toBe("/og.jpg");

    const meta = buildPageMetadata({
      title: "Portraits",
      ogTitle: "Portraits — Zetona_E Photography",
      description: "Intimate studio and environmental portraiture in Benin City.",
      path: "/work/portraits",
      ogImagePath: "/work/portraits/og.jpg",
    });

    expect(meta.alternates?.canonical).toBe("/work/portraits");
    expect(meta.openGraph?.siteName).toBe(siteConfig.brandName);
    expect((meta.openGraph as any)?.type).toBe("website");
    expect(meta.openGraph?.locale).toBe("en_NG");
    expect(meta.openGraph?.url).toBe(`${siteConfig.siteUrl}/work/portraits`);
    expect(meta.openGraph?.title).toBe("Portraits — Zetona_E Photography");
    expect((meta.openGraph?.images as any)?.[0]?.url).toBe("/work/portraits/og.jpg");
    expect((meta.twitter as any)?.card).toBe("summary_large_image");
    expect(meta.twitter?.title).toBe("Portraits — Zetona_E Photography");
  });

  it("truncates long descriptions cleanly on word boundaries", () => {
    const longText = "word ".repeat(50);
    const out = truncateDescription(longText, 160);
    expect(out.length).toBeLessThanOrEqual(160);
    expect(out.endsWith("…")).toBe(true);
  });

  it("rewrites Cloudinary and Unsplash URLs to JPEG for Satori OG rendering", () => {
    const cloudinary = "https://res.cloudinary.com/drgwnkllv/image/upload/v1794/zetona/photo.jpg";
    expect(toSatoriJpegUrl(cloudinary)).toContain("f_jpg");
    expect(toSatoriJpegUrl(cloudinary)).not.toContain("f_auto");

    const unsplash = "https://images.unsplash.com/photo-1534528741775-53994a69daeb";
    expect(toSatoriJpegUrl(unsplash)).toContain("fm=jpg");
  });

  it("includes confirmed social links in LocalBusiness JSON-LD when provided", () => {
    const jsonLd = buildLocalBusinessJsonLd({
      instagramUrl: "https://instagram.com/zetona_e",
    });
    expect(jsonLd.sameAs).toEqual(["https://instagram.com/zetona_e"]);
    expect(jsonLd.image).toBe(`${siteConfig.siteUrl}/og.jpg`);
  });
});
