import type { ReactNode } from "react";
import { TopNav } from "./TopNav";

export function SubpageShell({ children }: { children: ReactNode }) {
  return (
    <div className="interior">
      <TopNav />
      <main className="mx-auto my-auto w-full max-w-7xl">{children}</main>
    </div>
  );
}
