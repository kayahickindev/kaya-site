import Image from "next/image";
import { Fragment } from "react";

export function BuildDiagram() {
  return (
    <figure className="architecture">
      <div className="diagram-top">
        <div>
          <Image width={58} height={58} src="/logos/stack/swift.svg" alt="" />
          <strong>iOS</strong>
          <small>SwiftUI</small>
        </div>
        <div>
          <Image width={58} height={58} src="/logos/stack/react.svg" alt="" />
          <strong>Android</strong>
          <small>React Native</small>
        </div>
      </div>
      <svg viewBox="0 0 500 105" fill="none" aria-hidden="true">
        <path
          d="M125 0V24Q125 51 157 51H343Q375 51 375 24V0M250 51V105"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle cx="250" cy="51" r="5" fill="currentColor" />
      </svg>
      <div className="backend">
        <Image src="/logos/stack/firebase.svg" width={58} height={58} alt="" />
        <strong>Firebase</strong>
        <small>Shared backend</small>
      </div>
      <div className="wave" aria-hidden="true">
        {Array.from({ length: 62 }, (_, n) => (
          <i
            key={n}
            style={{
              height: Math.round(
                (0.4 + 0.6 * Math.sin(n * 0.45) ** 2) *
                  (8 + 57 * Math.sin((n / 61) * Math.PI) ** 2),
              ),
            }}
          />
        ))}
      </div>
      <figcaption>Live voice via WebRTC</figcaption>
    </figure>
  );
}

export function UniversityDiagram() {
  return (
    <figure className="alumni">
      <div className="alumni-head">
        <div>
          <span className="label">Student</span>Finance major
        </div>
        <div>
          <span className="label">Graduate</span>Financial analyst
        </div>
      </div>
      <svg viewBox="0 0 600 265" aria-hidden="true">
        <defs>
          <radialGradient id="alumni-glow">
            <stop stopColor="currentColor" stopOpacity=".26" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[76, 520].map((x) => (
          <Fragment key={x}>
            <circle cx={x} cy="139" r="103" fill="url(#alumni-glow)" />
            <circle cx={x} cy="139" r="19" fill="none" stroke="currentColor" />
            <circle cx={x} cy="139" r="7" fill="currentColor" />
          </Fragment>
        ))}
        {Array.from({ length: 21 }, (_, i) => (
          <path
            key={i}
            d={`M76 139 Q190 ${i * 21 - 75} 300 139T520 139`}
            stroke="currentColor"
            strokeWidth="1.25"
            opacity={0.35 + Math.cos((i - 9) / 7) * 0.45}
            fill="none"
          />
        ))}
        <circle cx="300" cy="139" r="24" fill="var(--btn)" />
        <path d="m288 139 8 8 16-16" stroke="var(--tt)" strokeWidth="3" fill="none" />
      </svg>
      <figcaption className="grad-caption">Both joined the Investment Club</figcaption>
      <div className="note-paper">
        <span className="label">Example introduction</span>
        <p>
          “We were both in the Investment Club. Could we meet after Friday’s panel? I’d love to hear
          how you got your first analyst role.”
        </p>
      </div>
    </figure>
  );
}
