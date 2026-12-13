import { pageMetadata } from "@/lib/page-metadata";
import { SubpageShell } from "@/components/SubpageShell";
import { Portrait } from "./Portrait";

export const metadata = pageMetadata(
  "/about",
  "About",
  "How Kaya Hickin went from landscaping with his dad to co-founding MyFutureSelf. His story, Miami University education and Cincinnati Inno Under 25 recognition.",
);

export default function AboutPage() {
  return (
    <SubpageShell page={metadata}>
      <Portrait />
    </SubpageShell>
  );
}
