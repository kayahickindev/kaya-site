import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describeReach, getStoreReach, reportDate } from "@/data/store-reach";

export async function profileText(file: "llms.txt" | "llms-full.txt") {
  const [text, report] = await Promise.all([
    readFile(join(process.cwd(), "src", "data", file), "utf8"),
    getStoreReach(),
  ]);
  const summary = [
    `MyFutureSelf had an estimated ${report.display} users as of ${reportDate(report.asOf)}.`,
    describeReach(report),
  ].join(" ");
  return new Response(text.replace("{{storeReport}}", summary), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
