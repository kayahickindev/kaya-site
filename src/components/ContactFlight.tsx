"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ContactSendoff } from "./ContactSendoff";
import { ContactPlane } from "./ContactPlane";
import s from "./Contact.module.css";

// The route and the paper share one coordinate system. The last point meets
// the paper's keel; every filament is a different edge of the same air current.
const route = (offset = 0) =>
  `M 28 ${482 + offset * .23}
   C 195 ${602 + offset} 608 ${554 + offset} 550 ${407 + offset * .38}
   C 509 ${302 - offset * .5} 289 ${345 - offset * .3} 384 209`;
const filaments = Array.from({ length: 13 }, (_, i) => (i - 6) * .95);
// Short round dashes on neighboring curves echo the particles on Home.
// The spacing stays fixed through hydration, pointer movement and resizing.
const dust = Array.from({ length: 31 }, (_, i) => ({
  d: route((i - 15) * 2.4),
  opacity: 0.97 * (1 - Math.abs(i - 15) / 16),
  strokeWidth: [0.85, 1.55, 1.1, 2, 1.3][i % 5],
  strokeDashoffset: i * 37,
  strokeDasharray: `.18 ${12 + (i % 3) * 4} .08 ${18 + (i % 4) * 6} .14 13 .12 21 .27 ${24 + (i % 5) * 2} .18 29`,
}));

export function ContactFlight() {
  const [still, setStill] = useState(false);
  const [departure, setDeparture] = useState<DOMRect | null>(null);
  const [flightStatus, setFlightStatus] = useState("");
  const flying = useRef(false);
  const completeFlight = useCallback(() => {
    flying.current = false;
    setDeparture(null);
    setFlightStatus("Paper airplane back. Ready to fly again.");
  }, []);
  const id = useId().replace(/:/g, "");
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, x = 0, y = 0, visible = true;
    function draw(time: number) {
      frame = 0;
      if (reduce.matches || document.hidden || !visible) return;
      const dt = last ? Math.min((time - last) / 1000, .04) : .016;
      last = time;
      const ease = 1 - Math.exp(-dt * 6);
      x += (target.current.x - x) * ease;
      y += (target.current.y - y) * ease;
      element!.style.setProperty("--bank-x", `${x}`);
      element!.style.setProperty("--bank-y", `${y}`);
      if (Math.abs(target.current.x - x) + Math.abs(target.current.y - y) > .001) {
        frame = requestAnimationFrame(draw);
      } else last = 0;
    }
    function resume() {
      if (reduce.matches) {
        cancelAnimationFrame(frame); frame = 0;
        x = y = 0;
        element!.style.setProperty("--bank-x", "0");
        element!.style.setProperty("--bank-y", "0");
      } else if (!frame && !document.hidden && visible) {
        last = 0;
        frame = requestAnimationFrame(draw);
      }
    }
    wake.current = resume;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
      else { cancelAnimationFrame(frame); frame = 0; }
    });
    observer.observe(element);
    reduce.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduce.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
      wake.current = () => {};
    };
  }, []);

  return <div ref={stage} className={s.flight}
    onPointerMove={(event) => {
      if (event.pointerType !== "mouse" || flying.current) return;
      const box = event.currentTarget.getBoundingClientRect();
      target.current = {
        x: ((event.clientX - box.left) / box.width - .5) * 2,
        y: ((event.clientY - box.top) / box.height - .5) * 2,
      };
      wake.current();
    }}
    onPointerLeave={() => { target.current = { x: 0, y: 0 }; wake.current(); }}>
    <div className={s.airspace}>
      <svg className={s.route} viewBox="0 0 760 640" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-route`} x1="28" y1="482" x2="560" y2="220" gradientUnits="userSpaceOnUse">
            <stop className={s.routeStart} stopOpacity="0" />
            <stop offset=".24" className={s.routeStart} />
            <stop offset=".62" className={s.routeMiddle} />
            <stop offset="1" className={s.routeEnd} />
          </linearGradient>
          <linearGradient id={`${id}-glint`} x1="100" y1="500" x2="500" y2="230" gradientUnits="userSpaceOnUse">
            <stop stopColor="currentColor" stopOpacity="0" />
            <stop offset=".5" stopColor="currentColor" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".2" />
          </linearGradient>
        </defs>
        <path className={s.routeGlow} d={route()} stroke={`url(#${id}-route)`} />
        <g className={s.filaments} stroke={`url(#${id}-route)`}>
          {filaments.map((offset, i) => <path key={i} d={route(offset)} opacity={.18 + (1 - Math.abs(offset) / 20) * .55} />)}
        </g>
        <g className={s.dust} stroke={`url(#${id}-route)`} strokeLinecap="round">
          {dust.map((attrs, i) => <path key={i} {...attrs} />)}
        </g>
        <path className={s.routeCore} d={route()} stroke={`url(#${id}-route)`} />
        <path className={s.signal} d={route()} pathLength="1" stroke={`url(#${id}-glint)`} />
        <path className={`${s.signal} ${s.spark}`} d={route()} pathLength="1" stroke="currentColor" strokeLinecap="round" />
      </svg>
      <span className={s.ground} aria-hidden="true" />
      <button className={s.planeButton} type="button" aria-label="Launch paper airplane"
        aria-disabled={!!departure}
        data-flying={!!departure}
        onClick={(event) => {
          if (flying.current) return;
          if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setStill(true);
            setFlightStatus("Ready for takeoff. Flight stays still with reduced motion.");
            return;
          }
          setStill(false);
          flying.current = true;
          target.current = { x: 0, y: 0 };
          stage.current?.style.setProperty("--bank-x", "0");
          stage.current?.style.setProperty("--bank-y", "0");
          setDeparture(event.currentTarget.getBoundingClientRect());
          setFlightStatus("Paper airplane in flight.");
        }}>
        <ContactPlane />
        <span aria-hidden="true" className={s.flightHint}>
          {still ? "Ready for takeoff" : departure ? "In flight" : "Launch"}
        </span>
      </button>
    </div>
    <span role="status" className="sr-only">{flightStatus}</span>
    {departure && createPortal(<ContactSendoff origin={departure} onComplete={completeFlight} />, document.body)}
  </div>;
}
