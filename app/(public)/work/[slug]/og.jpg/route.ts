import { buildCollectionOgProps, renderOgJpegResponse } from "@/lib/seo/og-image";

export const runtime = "nodejs";
export const revalidate = 300;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const props = await buildCollectionOgProps(slug);
  return renderOgJpegResponse(props);
}
