import { pageMetadata } from "@/lib/page-metadata";
import { SubpageShell } from "@/components/SubpageShell";
import { Portrait } from "./Portrait";

export const metadata = pageMetadata(
  "/about",
  "About",
  "How I went from landscaping with my dad and learning to code in middle school to studying in Luxembourg and co-founding MyFutureSelf.",
);

export default function AboutPage() {
  return (
    <SubpageShell>
      <Portrait />
    </SubpageShell>
  );
}
