import type { ReactNode } from "react";
import { RouteScene } from "./transitions/RouteScene";
import { TopNav } from "./TopNav";
import { PageSchema } from "./PageSchema";
import type { PageMetadata } from "@/lib/page-metadata";

export function SubpageShell({
  children,
  page,
}: {
  children: ReactNode;
  page: PageMetadata;
}) {
  return (
    <div className="interior">
      <PageSchema page={page} />
      <TopNav />
      <RouteScene>
        <div className="page-content">
          <main className="mx-auto my-auto w-full max-w-7xl">{children}</main>
        </div>
      </RouteScene>
    </div>
  );
}
