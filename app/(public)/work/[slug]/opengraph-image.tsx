import { getAllCollections, getAllPhotos } from "@/lib/db/data-store";
import { mockCollections, mockPhotos } from "@/lib/db/queries";
import { siteConfig } from "@/lib/site-config";
import { fetchPortraitDataUrl, OG_SIZE, renderOgCard } from "@/lib/seo/og-image";

export const runtime = "nodejs";
export const revalidate = 300;
export const alt = `${siteConfig.brandName} Collection`;
export const size = OG_SIZE;
export const contentType = "image/png";

interface ImageProps {
  params: Promise<{ slug: string }>;
}

export default async function CollectionOpenGraphImage({ params }: ImageProps) {
  const { slug } = await params;

  let title = "Selected Work";
  let description = `Portrait and studio photography collection by ${siteConfig.brandName} in ${siteConfig.city}.`;
  let photoCount = 0;
  let rawCoverUrl: string | null = null;
  let coverCaption: string | null = null;

  try {
    const [collectionsData, photosData] = await Promise.all([getAllCollections(), getAllPhotos()]);
    const collections = collectionsData.length > 0 ? collectionsData : mockCollections;
    const photos = photosData.length > 0 ? photosData : mockPhotos;

    const collection = collections.find((c) => c.slug === slug);
    const collectionPhotos = collection
      ? photos.filter((p) => p.collectionId === collection.id || p.collection?.slug === slug)
      : [];

    if (collection) {
      title = collection.title;
      description =
        collection.description ||
        `${collection.title} photography by ${siteConfig.brandName} in ${siteConfig.city}, ${siteConfig.country}.`;
      photoCount = collectionPhotos.length || collection.photoCount || 0;
      const cover = collection.coverPhoto || collectionPhotos[0] || photos[0];
      if (cover) {
        rawCoverUrl = cover.displayKey;
        coverCaption = cover.title || collection.title;
      }
    }
  } catch {
    const fallback = mockCollections.find((c) => c.slug === slug);
    if (fallback) {
      title = fallback.title;
      description = fallback.description || description;
      rawCoverUrl = fallback.coverPhoto?.displayKey || null;
    }
  }

  const portraitDataUrl = await fetchPortraitDataUrl(rawCoverUrl);

  return renderOgCard({
    eyebrow: `${siteConfig.brandName} · Collection`,
    headline: title,
    subtitle: description,
    footerLeft: `${siteConfig.city}, ${siteConfig.country}`,
    footerRight: photoCount > 0 ? `${photoCount} Photographs` : "View Collection",
    portraitDataUrl,
    portraitCaption: coverCaption,
  });
}
