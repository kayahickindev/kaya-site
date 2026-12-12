"use client";

import Link from "next/link";
import { flushSync } from "react-dom";
import { ViewTransition, useRef, type MouseEvent } from "react";
import { useNavigationChoreography } from "./transitions/useNavigationChoreography";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { siteConfig } from "@/data/content";

const navItems = [
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Stack", href: "/stack" },
  { label: "Credentials", href: "/credentials" },
  { label: "Contact", href: "/contact" },
];

function ThemeToggle() {
  const { setTheme } = useTheme();

  const toggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const theme = root.classList.contains("dark") ? "light" : "dark";
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(theme);
      return;
    }
    const box = event.currentTarget.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--sun-center", x + "px " + y + "px");
    root.style.setProperty("--sun-radius", Math.ceil(radius) + "px");
    root.dataset.themeChange = theme;
    const change = document.startViewTransition(() => flushSync(() => setTheme(theme)));
    void change.finished.finally(() => {
      if (root.dataset.themeChange !== theme) return;
      delete root.dataset.themeChange;
      root.style.removeProperty("--sun-center");
      root.style.removeProperty("--sun-radius");
    });
  };

  return (
    <div className="col-start-2 row-start-1 flex items-center justify-end sm:col-start-3">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label="Toggle color theme"
        className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white/45 text-neutral-700 backdrop-blur transition hover:bg-neutral-950/[0.055] hover:text-neutral-950 dark:border-white/10 dark:bg-white/[0.04] dark:text-neutral-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
      >
        {/* Icon driven by the .dark class so there is no hydration mismatch. */}
        <Sun size={16} className="hidden dark:block" />
        <Moon size={16} className="block dark:hidden" />
      </button>
    </div>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const current = navItems.findIndex(
    ({ href }) => pathname === href || pathname.startsWith(href + "/"),
  );
  const navRef = useRef<HTMLElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);
  useNavigationChoreography(navRef, markerRef, pathname);

  return (
    <ViewTransition name="masthead" share="masthead" default="none">
      <header className="site-header">
        <Link href="/" transitionTypes={["previous"]} className="site-mark">
          <span>{siteConfig.name}</span>
          <span className="sr-only">home</span>
        </Link>
        <nav ref={navRef} aria-label="Primary">
          {navItems.map(({ href, label }, index) => (
            <Link
              key={href}
              transitionTypes={[
                pathname === "/" ? "orbit" : index < current ? "previous" : index === current ? "overview" : "next",
              ]}
              href={href}
              aria-current={
                pathname === href
                  ? "page"
                  : pathname.startsWith(href + "/")
                    ? "location"
                    : undefined
              }
            >
              {label}
            </Link>
          ))}
          <span ref={markerRef} className="nav-marker" aria-hidden="true" />
        </nav>
        <ThemeToggle />
      </header>
    </ViewTransition>
  );
}
