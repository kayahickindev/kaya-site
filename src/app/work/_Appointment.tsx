"use client";

import { useId, useRef, ViewTransition } from "react";
import s from "./appointment.module.css";

// Position, scale and bank of each folded letter on its way in.
const letters = [
  [321, 427, 0.23, -28],
  [281, 456, 0.31, -12],
  [216, 435, 0.28, -6],
  [143, 451, 0.53, 9],
  [84, 402, 0.35, 26],
  [79, 330, 0.66, -35],
  [42, 224, 0.29, -23],
  [92, 186, 0.44, -36],
  [154, 126, 0.62, -15],
  [216, 81, 0.31, -10],
  [292, 96, 0.51, 24],
  [345, 144, 0.24, 46],
];

function Materials({ id }: { id: string }) {
  const metal = [
    "#543023",
    "#cb7850",
    "#ffdca0",
    "#aa532f",
    "#7c3e28",
    "#f8b170",
    "#fff3cc",
    "#cb774d",
    "#5b3029",
  ];
  const gradients = {
    copper: metal,
    fillet: ["#fffadc", "#cc956b", "#9d4c2b", "#fad599", "#fffaea", "#b5623c"],
    band: [
      "#633429",
      "#b96b45",
      "#f4b17b",
      "#ffdfa6",
      "#de874c",
      "#883b1e",
      "#d48456",
    ],
    page: ["var(--page-lit)", "var(--page)", "var(--page-edge)"],
    day: ["var(--day-lit)", "var(--day)"],
    flap: ["#fffada", "#ffcb7d", "#ff9760", "#ff733a"],
    pocket: ["#ffaf63", "#ff8242", "#d54219", "#671910"],
    seam: ["#fff5c6", "#f6ae68", "#ff5824"],
    ivory: ["#fffbe5", "#f1c49b", "#ab6848"],
    back: ["#ffeac2", "#df9d69", "#a8613e", "#6c3327"],
    tick: ["#ffdd97", "#ff803a", "#d73808"],
  };
  return (
    <defs>
      {Object.entries(gradients).map(([name, colors]) => (
        <linearGradient
          key={name}
          id={id + name}
          x2={name === "band" ? 0.98 : 0.68}
          y2={name === "copper" ? 0.32 : 1}
        >
          {colors.map((color, i) => (
            <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
          ))}
        </linearGradient>
      ))}
      <linearGradient
        id={id + "ribbon"}
        gradientUnits="userSpaceOnUse"
        x1="248"
        y1="220"
        x2="586"
        y2="268"
      >
        {[
          "#ad3413",
          "#ff6821",
          "#ffbc73",
          "#ef551a",
          "#ff9c51",
          "#ffdda1",
          "#d34a10",
          "#ff9d52",
          "#ffea9c",
        ].map((color, i) => (
          <stop key={i} offset={i / 8} stopColor={color} />
        ))}
      </linearGradient>
      <radialGradient id={id + "light"}>
        <stop stopColor="#ffba62" stopOpacity=".74" />
        <stop offset=".48" stopColor="#ff8133" stopOpacity=".28" />
        <stop offset="1" stopColor="#ff6927" stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + "shade"}>
        <stop stopColor="#120502" stopOpacity=".68" />
        <stop offset="1" stopColor="#130301" stopOpacity="0" />
      </radialGradient>
      <pattern
        id={id + "grain"}
        width="3"
        height="3"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M0 .4h3"
          stroke="#ffeab0"
          strokeOpacity=".16"
          strokeWidth=".7"
        />
      </pattern>
      <g id={id + "letter"}>
        <rect
          x="-49"
          y="-32"
          width="98"
          height="64"
          rx="2"
          fill={`url(#${id}back)`}
          stroke="#fff1c6"
          strokeWidth=".8"
        />
        <path d="M-48 31 -3 -5Q0 -7 3 -5L48 31" fill={`url(#${id}ivory)`} />
        <path d="m-48-29 44 41q4 4 9 0l43-41" fill="#582605" opacity=".45" />
        <path
          d="M-48-31h96L4 8Q0 11-4 8Z"
          fill={`url(#${id}ivory)`}
          stroke="#fff3d5"
          strokeWidth="1.3"
        />
      </g>
    </defs>
  );
}

function DeskCalendar({ id }: { id: string }) {
  const paint = (key: string) => `url(#${id}${key})`;
  return (
    <g>
      <ellipse
        cx="590"
        cy="486"
        rx="214"
        ry="40"
        fill={paint("shade")}
        transform="rotate(-9 590 486)"
      />
      <path
        d="M400 137 704 90 798 433 469 508 394 475Z M420 252 418 462 457 453Z"
        fillRule="evenodd"
        fill="#482015"
      />
      <path
        d="M394 470 749 390 798 424 798 434 469 508 394 481Z"
        fill={paint("copper")}
        stroke={paint("fillet")}
      />
      <path
        d="M394 470 730 395 798 424 469 498Z"
        fill={paint("band")}
        stroke={paint("fillet")}
      />
      <path d="M704 90 798 424 779 426 690 109Z" fill={paint("copper")} />
      <path d="M467 497 797 423" stroke="#fff6d7" strokeOpacity=".72" />
      <g transform="matrix(1 -.18 .175 1 390 139)">
        <rect
          x="7"
          y="6"
          width="329"
          height="323"
          rx="18"
          fill={paint("copper")}
          stroke={paint("fillet")}
          strokeWidth="2"
        />
        {[10, 7, 4].map((n) => (
          <rect
            key={n}
            x={n * 0.45}
            y={n}
            width="328"
            height="314"
            rx="16"
            fill="var(--page)"
            stroke={paint("fillet")}
            strokeWidth="1.6"
          />
        ))}
        <rect
          width="328"
          height="318"
          rx="16"
          fill={paint("page")}
          stroke={paint("fillet")}
          strokeWidth="2"
        />
        <path
          d="M0 64V16Q0 0 16 0H312Q328 0 328 16V64Z"
          fill={paint("band")}
          stroke={paint("fillet")}
          strokeWidth="2"
        />
        <rect width="328" height="64" rx="14" fill={paint("grain")} />

        <mask
          id={id + "mark"}
          x="130"
          y="8"
          width="68"
          height="48"
          maskUnits="userSpaceOnUse"
          style={{ maskType: "alpha" }}
        >
          <image
            x="133"
            y="13"
            width="62"
            height="38"
            href="/logos/appointra.png"
          />
        </mask>
        <g mask={paint("mark")}>
          <rect x="130" y="8" width="68" height="48" fill={paint("copper")} />
          <rect
            x="130"
            y="8"
            width="68"
            height="48"
            fill="#522610"
            opacity=".64"
          />
        </g>
        <path d="M2 65H326" stroke="#ffdda5" strokeWidth="1.2" />
        {[53, 275].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <ellipse
              cy="25"
              rx="14"
              ry="8"
              fill="#311810"
              stroke={paint("fillet")}
              strokeWidth="2"
            />
            <path
              d="M0 25V-11C0-45-36-44-36-13V-1"
              stroke="#63311d"
              strokeWidth="13"
              fill="none"
            />
            <path
              d="M0 25V-11C0-45-36-44-36-13V-1"
              stroke={paint("copper")}
              strokeWidth="11"
              fill="none"
            />
            <path
              d="M-3 22V-10Q-3-36-23-34"
              stroke="#ffedd5"
              strokeWidth="1.8"
              fill="none"
            />
          </g>
        ))}
        {Array.from({ length: 28 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${44 + 40 * (i % 7)} ${104 + 56 * Math.floor(i / 7)})`}
          >
            <rect
              x="-15"
              y="-18"
              width="30"
              height="36"
              rx="6"
              fill={paint("day")}
              stroke="var(--day-edge)"
            />
            <path d="M-10 18h20" stroke="#ffecb4" opacity=".28" />
          </g>
        ))}
      </g>
    </g>
  );
}

function Ribbon({ id, route }: { id: string; route: string }) {
  const paint = (key: string) => `url(#${id}${key})`;
  return (
    <>
      <g className={s.route} fill="none" strokeLinecap="round">
        <path
          d={route}
          pathLength="1"
          stroke="#56200a"
          strokeWidth="16"
          opacity=".18"
          transform="translate(1 6)"
        />
        <path
          d={route}
          pathLength="1"
          stroke={paint("ribbon")}
          strokeWidth="13"
        />
        <path
          d={route}
          pathLength="1"
          stroke="#fff9d5"
          strokeWidth="1.8"
          transform="translate(0 -4)"
          opacity=".82"
        />
        <path
          d={route}
          pathLength="1"
          stroke="#a92b09"
          strokeWidth="2"
          transform="translate(0 5)"
          opacity=".53"
        />
      </g>
      <path
        className={s.pulse}
        d={route}
        pathLength="1"
        stroke="#fff6c2"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

function Booking({ id }: { id: string }) {
  const paint = (key: string) => `url(#${id}${key})`;
  return (
    <g transform="translate(582 269) rotate(-10)">
      <g className={s.confirm}>
        <circle r="86" fill={paint("light")} />
        <rect
          x="-25"
          y="-20"
          width="54"
          height="54"
          rx="12"
          fill="#80300f"
          opacity=".67"
        />
        <rect
          x="-27"
          y="-27"
          width="54"
          height="54"
          rx="12"
          fill={paint("tick")}
          stroke="#ffdf95"
          strokeWidth="2"
        />
        <path
          d="m-12 1 8 8L13-9"
          fill="none"
          stroke="#a83e0f"
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m-12-1 8 8L13-11"
          fill="none"
          stroke="#fffbe2"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

function Inboxes({ id }: { id: string }) {
  return (
    <g className={s.fan}>
      <ellipse
        cx="273"
        cy="253"
        rx="256"
        ry="234"
        fill={`url(#${id}light)`}
        opacity=".46"
      />
      <g fill="none" stroke="var(--trace)" strokeLinecap="round">
        {Array.from({ length: 7 }, (_, i) => (
          <path
            key={i}
            className={s.current}
            opacity={i === 3 ? 0.68 : 0.3}
            strokeWidth={i === 3 ? 2 : 1}
            pathLength="1"
            d={`M${303 + i * 9} ${381 + i * 8} C${1 + i * 25} ${654 - i * 28},${-60 + i * 22} ${107 + i * 6},${235 + i * 3} ${71 + i * 8} C${405 - i * 10} ${47 + i * 8},346 198,262 261`}
          />
        ))}
      </g>
      {letters.map(([x, y, scale, angle], i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}
          opacity={0.32 + scale}
        >
          <use
            href={"#" + id + "letter"}
            className={s.mail}
            style={{ animationDelay: `${(i % 7) * 45}ms` }}
          />
        </g>
      ))}
    </g>
  );
}

function Reply({ id }: { id: string }) {
  const paint = (key: string) => `url(#${id}${key})`;
  return (
    <g transform="translate(262 261) rotate(-21)">
      <g className={s.reply}>
        <ellipse
          rx="128"
          ry="83"
          cx="7"
          cy="43"
          fill={paint("shade")}
          opacity=".64"
        />
        <rect
          x="-96"
          y="-58"
          width="192"
          height="125"
          rx="7"
          fill={paint("copper")}
        />
        <rect
          x="-98"
          y="-63"
          width="194"
          height="124"
          rx="6"
          fill={paint("pocket")}
          stroke="#ffe0a5"
          strokeWidth="2"
        />
        <path
          d="M-96 60 -4-8Q0-12 5-8L94 60"
          fill={paint("seam")}
          stroke="#ffcf8a"
        />
        <path d="M-97-52-6 30Q-1 35 7 29L95-52" fill="#7b2008" opacity=".33" />
        <path
          d="M-97-62H94L6 18Q0 23-7 18Z"
          fill={paint("flap")}
          stroke="#fff0bb"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M-94-60H90" stroke="#fff9cd" strokeWidth="2.5" />
      </g>
    </g>
  );
}

export function Appointment() {
  const id = useId().replace(/:/g, "");
  const illustration = useRef<SVGSVGElement>(null);

  function replay() {
    for (const clip of illustration.current?.getAnimations({ subtree: true }) ??
      []) {
      if (clip instanceof CSSAnimation) {
        clip.currentTime = 0;
        clip.play();
      }
    }
  }

  return (
    <ViewTransition name="outbound-letter" share="case-anchor" default="none">
      <figure
        className={s.work}
        aria-label="Appointra turns a reply from one of many inboxes into a scheduled sales call."
      >
        <svg
          viewBox="0 0 820 550"
          ref={illustration}
          aria-hidden="true"
          focusable="false"
        >
          <Materials id={id} />

          <g className={s.inboxes}>
            <Inboxes id={id} />
          </g>
          <g className={s.calendar}>
            <DeskCalendar id={id} />
          </g>
          {/* The spotlighted cell (164,160) projects to (582,269).
              Use a steeper curve on phones, where the calendar sits lower. */}
          <g className={s.wide}>
            <Ribbon
              id={id}
              route="M245 261 C367 175 368 451 483 351 S530 278 582 269"
            />
          </g>
          <g className={s.tall}>
            <Ribbon
              id={id}
              route="M316 114 C504 58,149 420,276 469 S464 375,550 434"
            />
          </g>
          <g className={s.calendar}>
            <Booking id={id} />
          </g>
          <g className={s.letter}>
            <Reply id={id} />
          </g>
        </svg>
        <button
          type="button"
          aria-label="Replay the journey from inbox to calendar"
          onClick={replay}
        />
      </figure>
    </ViewTransition>
  );
}
