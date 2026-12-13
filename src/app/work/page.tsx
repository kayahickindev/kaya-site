import { storeReach } from "@/data/store-reach";
import { getMarketingMetrics } from "@/lib/marketing-metrics";
import { pageMetadata } from "@/lib/page-metadata";
import { SubpageShell } from "@/components/SubpageShell";
import { Showcase } from "./_Showcase";

export const metadata = pageMetadata(
  "/work",
  "Work",
  "Explore five projects by Kaya Hickin, from training a model for Dog AI to scaling Appointra and building the iOS and Android apps for MyFutureSelf.",
);
export default async function WorkPage() {
  const snapshot = await getMarketingMetrics();
  return (
    <SubpageShell page={metadata}>
      <Showcase
        figures={
          snapshot && [snapshot.metrics.arr.display, storeReach.users]
        }
      />
    </SubpageShell>
  );
}
