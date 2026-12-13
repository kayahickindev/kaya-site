import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getStoreReach, reportDate } from "@/data/store-reach";

export async function profileText(file: "llms.txt" | "llms-full.txt") {
  const [text, report] = await Promise.all([
    readFile(join(process.cwd(), "src", "data", file), "utf8"),
    getStoreReach(),
  ]);
  const summary = [
    `MyFutureSelf had ${report.display} first-time downloads as of ${reportDate(report.asOf)}.`,
    `This combines first-time App Store downloads through ${reportDate(report.appStoreThrough)} (UTC) and Google Play first installs through ${reportDate(report.googlePlayThrough)} (Pacific).`,
    "People using both stores may count twice. Repeat downloads are excluded.",
  ].join(" ");
  return new Response(text.replace("{{storeReport}}", summary), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
