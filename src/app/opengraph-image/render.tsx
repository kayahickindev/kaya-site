import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type { PreviewCard } from "./cards";

// ImageResponse has no access to the page's CSS variables or next/font output.
// Mirror the shared dark palette; social crawlers receive one fixed composition.
const PAPER = "#060d14";
const INK = "#f2f8fb";
const ACCENT = "#76e3f2";
const MUTED = "#a6b8c3";
const OG_DIR = join(process.cwd(), "public", "og");

// Fixed points on a tilted elliptical band retain the home aperture's silhouette.
// No randomness, filters or particles in the reading area. SVG is rasterized by
// ImageResponse, keeping the geometry independent of Satori's CSS support.
const aperture = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <g transform="translate(600 315) rotate(-15)">
      <ellipse rx="602" ry="228" fill="none" stroke="${ACCENT}" stroke-opacity="0.24" stroke-width="0.8"/>
      ${Array.from({ length: 2400 }, (_, i) => {
        const angle = i * 2.399963229728653;
        const seed = Math.sin((i + 1) * 127.1) * 43758.5453;
        const spread = seed - Math.floor(seed);
        const band = spread * spread;
        const x = Math.cos(angle) * (602 + band * 62);
        const y = Math.sin(angle) * (228 + band * 38);
        const radius = 0.5 + ((i * 13) % 11) / 16;
        const opacity =
          (0.18 + (1 - band) * 0.44) *
          (0.65 + Math.abs(Math.sin(angle + 0.6)) * 0.35);
        return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${radius.toFixed(2)}" fill="${i % 7 === 0 ? INK : ACCENT}" opacity="${opacity.toFixed(2)}"/>`;
      }).join("")}
    </g>
  </svg>`,
).toString("base64")}`;

export async function renderPreview(card?: PreviewCard) {
  const [regular, headshot] = await Promise.all([
    readFile(join(OG_DIR, "geist-regular.ttf")),
    readFile(join(OG_DIR, "headshot.jpg")),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: 1200,
        height: 630,
        display: "flex",
        position: "relative",
        overflow: "hidden",
        backgroundColor: PAPER,
        color: INK,
        fontFamily: "Geist",
      }}
    >
      {/* Native images are required inside ImageResponse. */}
      <img
        alt=""
        src={aperture}
        width={1200}
        height={630}
        style={{ position: "absolute", top: 0, left: 0 }}
      />
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: card ? 176 : 209,
          left: 0,
          width: 1200,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <img
          alt=""
          src={`data:image/jpeg;base64,${headshot.toString("base64")}`}
          width={56}
          height={56}
          style={{ borderRadius: 28, marginRight: 16 }}
        />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 23, lineHeight: 1.3 }}>Kaya Hickin</div>
          <div style={{ fontSize: 20, color: MUTED, marginTop: 3 }}>
            {card ? card.label : "Co-founder & CTO"}
          </div>
        </div>
      </div>
      <h1
        style={{
          display: "flex",
          position: "absolute",
          top: card ? 266 : 285,
          left: 0,
          width: 1200,
          margin: 0,
          alignItems: "baseline",
          justifyContent: "center",
          fontSize: card ? card.titleSize : 85,
          fontWeight: 400,
          lineHeight: 1.1,
          letterSpacing: "-0.045em",
        }}
      >
        {card ? (
          <span style={{ color: ACCENT }}>{card.title}</span>
        ) : (
          <>
            <span>Building</span>
            <span style={{ marginLeft: 22, color: ACCENT }}>MyFutureSelf.</span>
          </>
        )}
      </h1>
      {card && (
        <div
          style={{
            display: "flex",
            position: "absolute",
            top: 404,
            left: 140,
            width: 920,
            justifyContent: "center",
            textAlign: "center",
            fontSize: 30,
            lineHeight: 1.35,
            color: MUTED,
          }}
        >
          {card.context}
        </div>
      )}
      <div
        style={{
          display: "flex",
          position: "absolute",
          top: 40,
          left: 60,
          fontSize: 18,
          color: MUTED,
          letterSpacing: "0.02em",
        }}
      >
        kayahickin.com
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Geist", data: regular, weight: 400, style: "normal" }],
    },
  );
}
