import { useId } from "react";
import s from "./Contact.module.css";

// Hand-letter the postmark so it prints consistently at this scale and
// stays part of the illustration, separate from the email link's label.
const stamp = {
  C: "M2-2Q1-3 0-3Q-2.5-3-2.5 0T0 3Q1 3 2 2",
  I: "M0-3V3",
  N: "M-2.2 3V-3L2.2 3V-3",
  A: "M-2.5 3L0-3L2.5 3M-1.7 1H1.7",
  T: "M-2.5-3H2.5M0-3V3",
  O: "M0-3Q2.4-3 2.4 0T0 3T-2.4 0T0-3Z",
  H: "M-2.2-3V3M2.2-3V3M-2.2 0H2.2",
};

function stampLine(letters: (keyof typeof stamp)[], radius: number, step: number) {
  return letters.map((letter, i) => (
    <path
      key={i}
      transform={`rotate(${(i - (letters.length - 1) / 2) * step}) translate(0 ${radius})`}
      d={stamp[letter]}
    />
  ));
}

/** Fold geometry is shared by the lit paper and its moving cast shadow. */
export function ContactPlane() {
  const id = useId().replace(/:/g, "");
  return <svg className={s.paper} viewBox="80 20 500 350" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-wing`} x1="240" y1="112" x2="299" y2="236" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fffef6" /><stop offset=".47" stopColor="#e7e0cd" /><stop offset="1" stopColor="#b0b3a6" />
          </linearGradient>
          <linearGradient id={`${id}-right`} x1="418" y1="123" x2="355" y2="327" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fffef5" /><stop offset=".52" stopColor="#ece7d8" /><stop offset="1" stopColor="#a6b1ae" />
          </linearGradient>
          <linearGradient id={`${id}-keel`} x1="261" y1="210" x2="303" y2="235" gradientUnits="userSpaceOnUse">
            <stop stopColor="#788887" /><stop offset=".48" stopColor="#a9b6b0" /><stop offset="1" stopColor="#465d64" />
          </linearGradient>
          <linearGradient id={`${id}-crease`} x1="282" y1="263" x2="306" y2="264" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e4eee9" /><stop offset=".6" stopColor="#fbfff7" /><stop offset="1" stopColor="#98b5bb" />
          </linearGradient>
          <filter id={`${id}-grain`} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency=".7 .2" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncA type="linear" slope=".095" /></feComponentTransfer>
            <feBlend in="SourceGraphic" mode="multiply" />
            <feComposite in2="SourceAlpha" operator="in" />
          </filter>
          <linearGradient id={`${id}-light`} x1="200" y1="150" x2="450" y2="300" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff8df" stopOpacity="0" />
            <stop offset=".55" stopColor="#fff8df" stopOpacity=".7" />
            <stop offset="1" stopColor="#fff8df" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-face`}><path d="M302 231 550 52 411 330Z" /></clipPath>
        </defs>
        <g>
          <path d="M118 149 550 52 411 333 302 234 277 312 254 212Z" fill="#758685" />
          <g filter={`url(#${id}-grain)`}>
            <path fill={`url(#${id}-keel)`} d="M254 208 277 309 550 52Z" />
            <path fill="#587583" d="M277 309 355 249 305 219Z" />
            <path fill={`url(#${id}-wing)`} d="M118 149 550 52 254 209Z" />
            <path fill={`url(#${id}-right)`} d="M302 231 550 52 411 330Z" />
            <path fill={`url(#${id}-crease)`} d="M277 309 302 231 550 52 294 225Z" />
          </g>
          <path d="M118 149 550 52 411 330 302 231 277 309 254 209Z" stroke="#53645d" strokeOpacity=".26" strokeWidth="1" />
          <path d="M302 231 550 52 309 235Z" fill="#4c625d" opacity=".16" />
          <path d="M254 209 550 52 257 214Z" fill="#293e41" opacity=".2" />
          <g clipPath={`url(#${id}-face)`} stroke="#637e7c" strokeWidth=".5" opacity=".19">
            <path d="M300 227Q396 178 510 161M305 236Q402 189 508 173M311 246Q405 201 502 187" />
            <path d="M402 295 412 301 433 260 440 263 467 215 476 216 495 178" />
          </g>
          <path className={s.paperLight} d="M118 149 550 52 254 209ZM302 231 550 52 411 330Z" fill={`url(#${id}-light)`} />
          {/* Airmail edging and a Roebling Bridge postmark follow the folds. */}
          <g transform="matrix(.96 -.22 .9 .4 147 150)">
            <path d="M0 0H144" stroke="#bd6555" strokeWidth="5" strokeDasharray="10 14" />
            <path d="M12 0H144" stroke="#375e67" strokeWidth="5" strokeDasharray="10 14" />
          </g>
          <g clipPath={`url(#${id}-face)`} color="#264e57" opacity=".84">
            <g transform="matrix(.81 -.57 .4 .77 400 212)">
              <g stroke="currentColor">
                <circle r="35" strokeWidth="1.4" />
                <circle r="33" strokeWidth=".5" />
                <circle r="22" strokeWidth=".9" />
                <path d="M-20 6H20M-20 3Q-13 1-10-10Q0 6 10-10Q13 1 20 3M-16 11H16" strokeWidth="1.1" />
                <path d="M-6-5V6M-3-2V6M0-2V6M3-2V6M6-5V6M-16 2V6M16 2V6" strokeWidth=".55" />
                <path d="M-10 9V-10M10 9V-10M-12-10H-8M8-10H12" strokeWidth="2.4" />
                <path d="M39-8q10-5 20 0t20 0t20 0M39-2q10-5 20 0t20 0t20 0M39 4q10-5 20 0t20 0t20 0M39 10q10-5 20 0t20 0t20 0" strokeWidth="1.4" opacity=".7" />
              </g>
              <g fill="currentColor">
                <circle cx="-27" cy="6" r="1.7" />
                <circle cx="27" cy="6" r="1.7" />
              </g>
              <g stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" strokeLinecap="square">
                {stampLine(["C", "I", "N", "C", "I", "N", "N", "A", "T", "I"], -27.6, 14.2)}
                {stampLine(["O", "H", "I", "O"], 27.6, -16.5)}
              </g>
            </g>
          </g>
          <path stroke="#fffff7" strokeOpacity=".9" strokeWidth="1.1" d="m118 149 432-97-248 179 109 99" />
          <path stroke="#fffff7" strokeOpacity=".5" strokeWidth=".8" d="m254 209 296-157M277 309l17-84L550 52" />
          <path stroke="#263f4c" strokeOpacity=".24" strokeWidth=".7" d="m118 150 136 59 23 100m25-78 109 99" />
        </g>
  </svg>;
}
