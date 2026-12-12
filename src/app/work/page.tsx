import { storeReach } from "@/data/store-reach";
import { getMarketingMetrics } from "@/lib/marketing-metrics";
import { pageMetadata } from "@/lib/page-metadata";
import { SubpageShell } from "@/components/SubpageShell";
import { Showcase } from "./_Showcase";

export const metadata = pageMetadata(
  "/work",
  "Work",
  "Five projects, from my first websites to MyFutureSelf.",
);
export default async function WorkPage() {
  const snapshot = await getMarketingMetrics();
  return (
    <SubpageShell>
      <Showcase
        figures={
          snapshot && [snapshot.metrics.arr.display, storeReach.users]
        }
      />
    </SubpageShell>
  );
}
