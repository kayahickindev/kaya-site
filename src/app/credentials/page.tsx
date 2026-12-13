import { pageMetadata } from "@/lib/page-metadata";
import Archive from "./Archive";
import { SubpageShell } from "@/components/SubpageShell";
export const metadata = pageMetadata(
  "/credentials",
  "Credentials and Training",
  "Kaya Hickin’s DHS Trusted Tester certification, Microsoft Applied Skills and training in web accessibility, cybersecurity and student privacy.",
);

export default function CredentialsPage() {
  return (
    <SubpageShell page={metadata}>
      <Archive />
    </SubpageShell>
  );
}
