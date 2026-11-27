import { siteConfig } from "@/lib/site-config";

/**
 * Structured Data helpers (JSON-LD)
 * Source: docs/SEO.md §3
 */

export function buildLocalBusinessJsonLd(socials?: {
  instagramUrl?: string | null;
  facebookUrl?: string | null;
  tiktokUrl?: string | null;
  xUrl?: string | null;
}) {
  const sameAs = [
    socials?.instagramUrl || siteConfig.socials.instagram,
    socials?.facebookUrl || siteConfig.socials.facebook,
    socials?.tiktokUrl || siteConfig.socials.tiktok,
    socials?.xUrl || siteConfig.socials.x,
  ].filter((url): url is string => Boolean(url));

  return {
    "@context": "https://schema.org",
    "@type": ["ProfessionalService", "Photographer"],
    name: siteConfig.brandName,
    description: siteConfig.defaultDescription,
    url: siteConfig.siteUrl,
    image: `${siteConfig.siteUrl}/opengraph-image`,
    email: siteConfig.email,
    telephone: siteConfig.phoneE164,
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.city,
      addressCountry: "NG",
    },
    areaServed: [siteConfig.city, "Nigeria", "Worldwide"],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildCollectionJsonLd(collection: {
  title: string;
  description?: string | null;
  slug: string;
  photos?: Array<{
    id: string;
    title?: string | null;
    alt: string;
    caption?: string | null;
    displayKey: string;
  }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${collection.title} Portraits | ${siteConfig.brandName}`,
    description:
      collection.description ||
      `${collection.title} portraits by ${siteConfig.brandName}, studio and portrait photographer in Benin City.`,
    url: `${siteConfig.siteUrl}/work/${collection.slug}`,
    hasPart: (collection.photos || []).map((photo) => ({
      "@type": "ImageObject",
      contentUrl: `${siteConfig.siteUrl}/photos/${photo.id}`,
      name: photo.title || photo.alt,
      caption: photo.caption || photo.alt,
      creator: {
        "@type": "Person",
        name: siteConfig.brandName,
      },
      copyrightHolder: {
        "@type": "Person",
        name: siteConfig.brandName,
      },
    })),
  };
}
