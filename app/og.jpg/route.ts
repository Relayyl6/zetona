import { buildHomeOgProps, renderOgJpegResponse } from "@/lib/seo/og-image";

export const runtime = "nodejs";
export const revalidate = 300;

export async function GET() {
  const props = await buildHomeOgProps();
  return renderOgJpegResponse(props);
}
