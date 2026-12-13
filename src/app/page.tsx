import { CommandCenter } from "@/components/CommandCenter";
import { PageSchema } from "@/components/PageSchema";
import { siteConfig } from "@/data/content";
import { getStoreReach } from "@/data/store-reach";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata = pageMetadata(
  "/",
  siteConfig.name,
  siteConfig.seo.description,
);

export default async function Home() {
  const reach = await getStoreReach();
  return (
    <>
      <PageSchema page={metadata} />
      <CommandCenter downloads={reach.display} />
    </>
  );
}
