import { siteConfig } from "@/lib/site-config";
import { buildHomeOgProps, OG_SIZE, renderOgCard } from "@/lib/seo/og-image";

export const runtime = "nodejs";
export const revalidate = 300;
export const alt = `${siteConfig.brandName} — Studio & Portrait Photographer in ${siteConfig.city}, ${siteConfig.country}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const props = await buildHomeOgProps();
  return renderOgCard(props);
}
