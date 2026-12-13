"use client";

import { useEffect, useRef, type ComponentType } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { storeReach } from "@/data/store-reach";
import { siteConfig } from "@/data/content";
import { ParticleMorph } from "./ParticleMorph";
import { RouteScene } from "./transitions/RouteScene";
import { TopNav } from "./TopNav";
import styles from "./CommandCenter.module.css";

function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function TwitterIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function InstagramIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function SocialPill({
  href,
  label,
  icon: Icon,
  brandClass,
}: {
  href: string;
  label: string;
  icon: ComponentType<{ size?: number }>;
  brandClass: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={`grid size-10 place-items-center rounded-full transition motion-safe:hover:-translate-y-0.5 ${brandClass}`}
    >
      <Icon size={18} />
    </a>
  );
}

function SocialLinks() {
  return (
    <>
      <SocialPill
        href={siteConfig.social.github}
        label="GitHub"
        icon={GitHubIcon}
        brandClass="hover:bg-[#181717] hover:text-white hover:border-[#181717] dark:hover:bg-white dark:hover:text-neutral-950"
      />
      <SocialPill
        href={siteConfig.social.linkedin}
        label="LinkedIn"
        icon={LinkedInIcon}
        brandClass="hover:bg-[#0a66c2] hover:text-white hover:border-[#0a66c2]"
      />
      <SocialPill
        href={siteConfig.social.twitter}
        label="X / Twitter"
        icon={TwitterIcon}
        brandClass="hover:bg-black hover:text-white hover:border-black dark:hover:bg-white dark:hover:text-neutral-950"
      />
      <SocialPill
        href={siteConfig.social.instagram}
        label="Instagram"
        icon={InstagramIcon}
        brandClass="hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-700 hover:text-white hover:border-transparent"
      />
    </>
  );
}

function ramp(start: number, end: number, position: number) {
  const t = Math.min(1, Math.max(0, (position - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function CommandCenter() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const button = element.querySelector<HTMLAnchorElement>("[data-magnet]")!;
    const surname = element.querySelector<HTMLElement>("h1 em")!;
    const reset = () => {
      button.style.translate = "";
      surname.style.removeProperty("--light-x");
      surname.style.removeProperty("--light-y");
    };
    const attract = (event: PointerEvent) => {
      if (reduced.matches || event.pointerType !== "mouse") return;
      const rect = button.getBoundingClientRect();
      const name = surname.getBoundingClientRect();
      const x = event.clientX - name.left;
      const y = event.clientY - name.top;
      if (
        x > -name.height &&
        x < name.width + name.height &&
        Math.abs(y - name.height / 2) < name.height * 1.5
      ) {
        surname.style.setProperty("--light-x", x + "px");
        surname.style.setProperty("--light-y", y + "px");
      } else if (surname.style.getPropertyValue("--light-x")) {
        surname.style.removeProperty("--light-x");
        surname.style.removeProperty("--light-y");
      }
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      const pull = 0.26 * (1 - ramp(22, 104, Math.hypot(dx, dy)));
      button.style.translate = pull ? `${dx * pull}px ${dy * pull}px` : "";
    };
    const controller = new AbortController();
    const options = { passive: true, signal: controller.signal };
    element.setAttribute("data-ready", "");
    window.addEventListener("pointermove", attract, options);
    document.documentElement.addEventListener("pointerleave", reset, options);
    reduced.addEventListener("change", reset, options);
    return () => controller.abort();
  }, []);

  return (
    <main className={styles.page}>
      <div ref={stage} className={styles.stage} data-story="">
        <div className={styles.navigation}>
          <TopNav />
        </div>
        <RouteScene>
          <div className="absolute inset-0">
            <div className={styles.art}>
              <ParticleMorph />
            </div>
            <div data-layer="" className={styles.cover}>
              <div className={styles.portrait}>
                <Image
                  src="/og/headshot.jpg"
                  alt=""
                  width={128}
                  height={128}
                  preload
                />
              </div>
              <h1 className={styles.title}>
                <span>Kaya</span>{" "}
                <em>
                  Hickin<span>.</span>
                </em>
              </h1>
              <div className={styles.identity}>
                <p>
                  Co-founder &amp; CTO at <strong>MyFutureSelf</strong>
                </p>
                <p className={styles.downloads}>
                  <span>{storeReach.users}</span> downloads
                </p>
              </div>
              <div className={styles.actions}>
                <Link
                  data-magnet=""
                  transitionTypes={["orbit"]}
                  href="/work"
                  className={styles.work}
                >
                  See work
                  <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
              <div className={styles.networks}>
                <SocialLinks />
              </div>
            </div>
          </div>
        </RouteScene>
      </div>
    </main>
  );
}
