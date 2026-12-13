import { renderPreview } from "./render";

export const runtime = "nodejs";
export const dynamic = "force-static";

export async function GET() {
  return renderPreview();
}
