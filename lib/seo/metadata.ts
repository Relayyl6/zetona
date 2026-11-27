import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const SITE_KEYWORDS = [
  "Zetona_E",
  "Zetona photography",
  "portrait photographer Benin City",
  "studio photographer Benin City",
  "Benin City photo studio",
  "Nigerian portrait photographer",
  "editorial photography Nigeria",
  "studio sessions Edo State",
  "creative portrait photography",
];

/**
 * Truncates text cleanly on a word boundary for Open Graph / search descriptions.
 */
export function truncateDescription(text: string, maxLength = 160): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}…`;
}

export function buildAbsoluteUrl(path = "/"): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return cleanPath === "/" ? siteConfig.siteUrl : `${siteConfig.siteUrl}${cleanPath}`;
}

export function buildShareImages(imagePath = "/og.jpg", altText?: string) {
  const alt =
    altText ||
    `${siteConfig.brandName} — ${siteConfig.descriptor} in ${siteConfig.city}, ${siteConfig.country}`;
  const absolute = buildAbsoluteUrl(imagePath);

  return {
    openGraph: [
      {
        url: imagePath,
        secureUrl: absolute,
        width: 1200,
        height: 630,
        alt,
        type: "image/jpeg",
      },
    ],
    twitter: [
      {
        url: imagePath,
        width: 1200,
        height: 630,
        alt,
      },
    ],
  };
}

export const defaultShareImages = buildShareImages("/og.jpg");

/**
 * Root metadata used in app/layout.tsx.
 */
export function buildRootMetadata(): Metadata {
  return {
    metadataBase: new URL(siteConfig.siteUrl),
    applicationName: siteConfig.brandName,
    title: {
      template: `%s | ${siteConfig.brandName}`,
      default: siteConfig.defaultTitle,
    },
    description: siteConfig.defaultDescription,
    keywords: SITE_KEYWORDS,
    authors: [{ name: siteConfig.brandName, url: siteConfig.siteUrl }],
    creator: siteConfig.brandName,
    publisher: siteConfig.brandName,
    category: "Photography",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.brandName,
      locale: "en_NG",
      url: siteConfig.siteUrl,
      title: siteConfig.defaultTitle,
      description: siteConfig.defaultDescription,
      images: defaultShareImages.openGraph,
    },
    twitter: {
      card: "summary_large_image",
      title: siteConfig.defaultTitle,
      description: siteConfig.defaultDescription,
      images: defaultShareImages.twitter,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    manifest: "/manifest.webmanifest",
  };
}

interface PageMetadataOptions {
  title: string;
  /** Optional override for Open Graph & Twitter popup card title */
  ogTitle?: string;
  description: string;
  path?: string;
  /** Optional custom Open Graph image path (defaults to /og.jpg) */
  ogImagePath?: string;
  /** Use exact title without appending "| Zetona_E" template */
  absoluteTitle?: boolean;
  /** Prevent search engine indexing on utility routes */
  noIndex?: boolean;
  /** Attach share images (defaults to true) */
  includeDefaultImages?: boolean;
}

/**
 * Builds full, non-destructive Metadata for public routes so Open Graph, Twitter,
 * and canonical URLs stay complete across WhatsApp, iMessage, X, Discord, and LinkedIn.
 */
export function buildPageMetadata({
  title,
  ogTitle,
  description,
  path = "/",
  ogImagePath = "/og.jpg",
  absoluteTitle = false,
  noIndex = false,
  includeDefaultImages = true,
}: PageMetadataOptions): Metadata {
  const cleanDescription = truncateDescription(description, 165);
  const fullShareTitle =
    ogTitle ||
    (absoluteTitle || title.includes(siteConfig.brandName)
      ? title
      : `${title} | ${siteConfig.brandName}`);
  const url = buildAbsoluteUrl(path);
  const shareImages = buildShareImages(ogImagePath, fullShareTitle);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: cleanDescription,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.brandName,
      locale: "en_NG",
      url,
      title: fullShareTitle,
      description: cleanDescription,
      ...(includeDefaultImages ? { images: shareImages.openGraph } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullShareTitle,
      description: cleanDescription,
      ...(includeDefaultImages ? { images: shareImages.twitter } : {}),
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
