import type { ReactNode } from "react";
import type { PageMetadata } from "@/lib/page-metadata";
import { RouteScene } from "./transitions/RouteScene";
import { PortfolioFooter } from "./PortfolioFooter";
import { TopNav } from "./TopNav";
import { PageSchema } from "./PageSchema";
import "./portfolio.css";

export function PortfolioShell({
  page,
  project,
  screen = false,
  children,
}: {
  page: PageMetadata;
  project?: string;
  screen?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="portfolio-page" data-screen-page={screen || undefined} data-project={project}>
      <PageSchema page={page} />
      <TopNav />
      <RouteScene>
        <main>{children}</main>
      </RouteScene>
      {!screen && <PortfolioFooter />}
    </div>
  );
}
