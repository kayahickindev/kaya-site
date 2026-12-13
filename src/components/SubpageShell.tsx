import type { ReactNode } from "react";
import { RouteScene } from "./transitions/RouteScene";
import { TopNav } from "./TopNav";

export function SubpageShell({ children }: { children: ReactNode }) {
  return (
    <div className="interior">
      <TopNav />
      <RouteScene>
        <div className="page-content">
          <main className="mx-auto my-auto w-full max-w-7xl">{children}</main>
        </div>
      </RouteScene>
    </div>
  );
}
