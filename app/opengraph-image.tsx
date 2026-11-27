import { getSiteSettings, getAllPhotos } from "@/lib/db/data-store";
import { mockPhotos } from "@/lib/db/queries";
import { siteConfig } from "@/lib/site-config";
import { fetchPortraitDataUrl, OG_SIZE, renderOgCard } from "@/lib/seo/og-image";

export const runtime = "nodejs";
export const revalidate = 300;
export const alt = `${siteConfig.brandName} — Studio & Portrait Photographer in ${siteConfig.city}, ${siteConfig.country}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  let rawPortraitUrl: string | null = null;
  let portraitCaption: string | null = null;
  let subtitle: string = siteConfig.defaultDescription;

  try {
    const [settings, photos] = await Promise.all([getSiteSettings(), getAllPhotos()]);
    const catalog = photos.length > 0 ? photos : mockPhotos;

    const preferredId =
      settings.homeSplitPhotoIds?.[0] ||
      settings.homeHeroPhotoIds?.[0] ||
      settings.footerPhotoId;

    const featured =
      (preferredId ? catalog.find((p) => p.id === preferredId) : null) ||
      catalog.find((p) => p.featuredHome) ||
      catalog[0];

    if (featured) {
      rawPortraitUrl = featured.displayKey;
      portraitCaption = featured.title || "Selected Portrait";
    }

    if (settings.bio) {
      const firstSentence = settings.bio.split("\n\n")[0]?.trim();
      if (firstSentence && firstSentence.length <= 155) {
        subtitle = firstSentence;
      }
    }
  } catch {
    rawPortraitUrl = mockPhotos[0]?.displayKey || null;
  }

  const portraitDataUrl = await fetchPortraitDataUrl(rawPortraitUrl);

  return renderOgCard({
    eyebrow: "Studio & Portrait Photography",
    headline: siteConfig.brandName,
    subtitle,
    footerLeft: `${siteConfig.city}, ${siteConfig.country} · Commissions Open`,
    footerRight: "Portraits · Studio · Editorial",
    portraitDataUrl,
    portraitCaption,
  });
}
