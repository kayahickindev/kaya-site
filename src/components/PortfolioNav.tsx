"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/data/content";
import { ThemeToggle } from "./TopNav";
import { replaceSection } from "./sectionHash";

function Wordmark() {
  return (
    <>
      <svg viewBox="0 0 44 40" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.65" transform="rotate(-33 22 20)">
          <ellipse cx="22" cy="20" rx="21" ry="10" />
          <ellipse cx="22" cy="20" rx="10" ry="20" />
        </g>
        <circle cx="22" cy="20" r="4" fill="var(--ink)" />
      </svg>
      <b>{siteConfig.name}</b>
    </>
  );
}

export function PortfolioNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const project = pathname.startsWith("/work/") ? pathname.split("/")[2] : null;

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const wide = matchMedia("(width > 880px)");
    const close = () => setOpen(false);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    wide.addEventListener("change", close);
    header.current?.querySelector<HTMLAnchorElement>("nav a")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <header ref={header} className={"mast" + (open ? " open" : "")}>
      <Link
        href="/"
        className="mastname"
        aria-label="Kaya Hickin home"
        transitionTypes={["previous"]}
      >
        <Wordmark />
      </Link>
      <nav aria-label="Primary" id="portfolio-nav">
        {["Work", "About", "Stack", "Credentials"].map((label) => {
          const href = "/" + label.toLowerCase();
          return (
            <Link
              key={href}
              href={
                href === "/work" && project && project !== "myfutureself"
                  ? href + "#" + project
                  : href
              }
              aria-current={
                pathname === href
                  ? "page"
                  : pathname.startsWith(href + "/")
                    ? "location"
                    : undefined
              }
              onNavigate={(e) => {
                setOpen(false);
                if (pathname === href && location.hash) {
                  e.preventDefault();
                  replaceSection("");
                  window.scrollTo(0, 0);
                }
              }}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mast-actions">
        <ThemeToggle compact />
        <Link className="contact" href="/contact">
          Contact <ArrowRight aria-hidden />
        </Link>
        <button
          ref={toggle}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="portfolio-nav"
          aria-label={open ? "Close navigation" : "Open navigation"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

export function PortfolioFooter() {
  const { linkedin, github, twitter, instagram } = siteConfig.social;
  return (
    <footer className="trail wrap">
      <Link href="/" className="sign" aria-label="Kaya Hickin home">
        <Wordmark />
      </Link>
      <nav aria-label="Social">
        {Object.entries({
          LinkedIn: linkedin,
          GitHub: github,
          X: twitter,
          Instagram: instagram,
        }).map(([name, href]) => (
          <a key={name} href={href} className="inlineact" target="_blank" rel="noopener noreferrer">
            {name}
            <ArrowUpRight aria-hidden />
          </a>
        ))}
      </nav>
      <Link href="/contact" className="inlineact">
        Contact <ArrowRight aria-hidden />
      </Link>
    </footer>
  );
}
