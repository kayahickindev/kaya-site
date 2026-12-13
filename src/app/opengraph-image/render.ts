import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { previewCards } from "./cards";

// Serve the approved 1200 × 630 crops at the established share URLs. Only
// build-time files from the card allowlist can reach the filesystem.
export async function renderPreview(card?: (typeof previewCards)[number]) {
  const file = (card?.slug ?? "home") + ".png";
  const image = await readFile(join(process.cwd(), "public", "og", file));
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600, must-revalidate",
    },
  });
}
