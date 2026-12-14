import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/data/content";

export function PortfolioFooter() {
  const { linkedin, github, twitter, instagram } = siteConfig.social;
  return (
    <footer className="trail wrap">
      <Link href="/" className="sign" aria-label="Kaya Hickin home">
        <b>{siteConfig.name}</b>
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
