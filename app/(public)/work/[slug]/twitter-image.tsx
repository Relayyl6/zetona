import CollectionOpenGraphImage from "./opengraph-image";
import { siteConfig } from "@/lib/site-config";
import { OG_SIZE } from "@/lib/seo/og-image";

export const runtime = "nodejs";
export const revalidate = 300;
export const alt = `${siteConfig.brandName} Collection`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default CollectionOpenGraphImage;
