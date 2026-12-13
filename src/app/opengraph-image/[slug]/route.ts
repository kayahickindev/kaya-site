import { previewCards } from "../cards";
import { renderPreview } from "../render";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return previewCards.map(({ slug }) => ({ slug }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  // Exact allowlist lookup, including in development. Never use a slug as a path.
  const card = previewCards.find((candidate) => candidate.slug === slug);
  if (!card) return new Response("Not found", { status: 404 });
  return renderPreview(card);
}
