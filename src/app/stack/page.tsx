import { pageMetadata } from "@/lib/page-metadata";
import { StackGrid } from "@/components/StackGrid";
import { SubpageShell } from "@/components/SubpageShell";

export const metadata = pageMetadata(
  "/stack",
  "Stack",
  "The tools I use to build and ship MyFutureSelf across iOS, Android and the web.",
);

export default function StackPage() {
  return (
    <SubpageShell>
      <StackGrid />
    </SubpageShell>
  );
}
