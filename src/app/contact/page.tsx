import { pageMetadata } from "@/lib/page-metadata";
import { ContactPanel } from "@/components/ContactBody";
import { SubpageShell } from "@/components/SubpageShell";

export const metadata = pageMetadata(
  "/contact",
  "Contact",
  "Get in touch with Kaya Hickin about MyFutureSelf, AI agents, investing or building together.",
);

export default function ContactPage() {
  return (
    <SubpageShell page={metadata}>
      <ContactPanel />
    </SubpageShell>
  );
}
