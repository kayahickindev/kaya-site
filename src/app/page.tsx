import { CommandCenter } from "@/components/CommandCenter";
import { siteConfig } from "@/data/content";
import { getContributionCalendar } from "@/lib/github-contributions";

export default async function Home() {
  const contributions = await getContributionCalendar(
    siteConfig.github.username,
  );
  return <CommandCenter contributions={contributions} />;
}
