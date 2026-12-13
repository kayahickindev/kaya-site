import { PortfolioShell } from "@/components/PortfolioShell";
import { CompactIndex } from "@/components/CompactIndex";
import { CompactWork } from "./_CompactWork";
import { getPortfolioFigures } from "@/lib/portfolio-figures";
import { pageMetadata } from "@/lib/page-metadata";
import { SubpageShell } from "@/components/SubpageShell";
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
      compact={
        <PortfolioShell page={metadata}>
          <CompactWork />
        </PortfolioShell>
      }
    >
      <SubpageShell page={metadata}>
        <Showcase figures={figures} />
      </SubpageShell>
    </CompactIndex>
  );
}
