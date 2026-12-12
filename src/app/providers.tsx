"use client";

import { ProjectFrames } from "./work/_ProjectFrames";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <ProjectFrames>{children}</ProjectFrames>
    </ThemeProvider>
  );
}
