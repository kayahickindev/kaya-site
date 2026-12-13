import { PortfolioShell } from "@/components/PortfolioShell";
import { CompactIndex } from "@/components/CompactIndex";
import { pageMetadata } from "@/lib/page-metadata";
import { StackGrid } from "@/components/StackGrid";
import { SubpageShell } from "@/components/SubpageShell";

export const metadata = pageMetadata(
  "/stack",
  "Technology Stack",
  "How Kaya Hickin builds MyFutureSelf with SwiftUI, React Native and Firebase, and uses Claude Code and Codex in his development workflow.",
);

export default function StackPage() {
  return (
    <CompactIndex
      compact={
        <PortfolioShell page={metadata}>
          <StackGrid compact />
        </PortfolioShell>
      }
    >
      <SubpageShell page={metadata}>
        <StackGrid />
      </SubpageShell>
    </CompactIndex>
  );
}
