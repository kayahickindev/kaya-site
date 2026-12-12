import { pageMetadata } from "@/lib/page-metadata";
import Archive from "./Archive";
import { SubpageShell } from "@/components/SubpageShell";
export const metadata = pageMetadata(
  "/credentials",
  "Credentials",
  "Kaya Hickin's certifications and training in web accessibility, AI security, student privacy and secure software development.",
);

export default function CredentialsPage() {
  return (
    <SubpageShell>
      <Archive />
    </SubpageShell>
  );
}
