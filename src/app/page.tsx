import { CommandCenter } from "@/components/CommandCenter";
import { PageSchema } from "@/components/PageSchema";
import { siteConfig } from "@/data/content";
import { storeReach } from "@/data/store-reach";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "/",
  siteConfig.name,
  siteConfig.seo.description(storeReach.users),
);

export default function Home() {
  return (
    <>
      <PageSchema page={metadata} />
      <CommandCenter />
    </>
  );
}
