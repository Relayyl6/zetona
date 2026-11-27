import { getSiteSettings, getAllPhotos } from "@/lib/db/data-store";
import { ContactClient } from "@/components/contact/ContactClient";
import { siteConfig } from "@/lib/site-config";
import { buildPageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact & Booking",
  ogTitle: `Book a Session with ${siteConfig.brandName} | Studio & Portrait Photography`,
  description: `Book a portrait, studio, or editorial session with ${siteConfig.brandName} in ${siteConfig.city}, ${siteConfig.country}. Direct enquiries via form, email, or WhatsApp.`,
  path: "/contact",
});

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [settings, photos] = await Promise.all([
    getSiteSettings(),
    getAllPhotos(),
  ]);

  // Resolves the exact photo selected for the footer in Admin Settings (Section 5)
  const footerPhoto = settings.footerPhotoId
    ? photos.find((p) => p.id === settings.footerPhotoId)
    : null;

  const portraitSrc =
    footerPhoto?.displayKey ||
    photos[0]?.displayKey ||
    "https://res.cloudinary.com/drgwnkllv/image/upload/v1794171645/zetona/ilzulvfc226tqfjr5jyr.jpg";

  return <ContactClient portraitSrc={portraitSrc} />;
}
