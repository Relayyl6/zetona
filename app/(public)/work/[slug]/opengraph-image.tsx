import { siteConfig } from "@/lib/site-config";
import { buildCollectionOgProps, OG_SIZE, renderOgCard } from "@/lib/seo/og-image";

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
  const props = await buildCollectionOgProps(slug);
  return renderOgCard(props);
}
