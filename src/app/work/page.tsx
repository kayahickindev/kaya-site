import { PortfolioShell } from "@/components/PortfolioShell";
import { CompactIndex } from "@/components/CompactIndex";
import { CompactWork } from "./_CompactWork";
import { getPortfolioFigures } from "@/lib/portfolio-figures";
import { pageMetadata } from "@/lib/page-metadata";
import { Showcase } from "./_Showcase";

export const metadata = pageMetadata(
  "/work",
  "Work",
  "Three companies and two independent projects by Kaya Hickin. Explore MyFutureSelf, Appointra, LeadBoost Pro, Dog AI and Viral Loop.",
);
export default async function WorkPage() {
  const figures = await getPortfolioFigures();
  return (
    <CompactIndex
      when="(max-height: 460px)"
      compact={
        <PortfolioShell page={metadata}>
          <CompactWork />
        </PortfolioShell>
      }
    >
      <PortfolioShell page={metadata} screen>
        <Showcase figures={figures} />
      </PortfolioShell>
    </CompactIndex>
  );
}
