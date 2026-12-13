import { getStoreReach } from "@/data/store-reach";
import { getMarketingMetrics, publishedOn } from "./marketing-metrics";

// Only these display values and report dates may cross into a client component.
export async function getPortfolioFigures() {
  const [downloads, { metrics, generatedAt }] = await Promise.all([
    getStoreReach(),
    getMarketingMetrics(),
  ]);
  return {
    downloads,
    paid: metrics.payingSubscribers.display,
    arr: metrics.arr.display,
    asOf: Number.isFinite(Date.parse(generatedAt)) ? generatedAt.slice(0, 10) : publishedOn,
  };
}

export type PortfolioFigures = Awaited<ReturnType<typeof getPortfolioFigures>>;
