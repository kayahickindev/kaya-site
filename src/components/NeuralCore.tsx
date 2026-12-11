"use client";

import { useEffect, useRef } from "react";

// Decorative hero animation: a rotating point-cloud sphere with a breathing
// surface, light pulses racing along great-circle arcs between nodes, a
// scanning band, and tilted orbit rings with satellites. Pure canvas 2D, no
// dependencies. It pauses offscreen and in hidden tabs, follows the theme, and
// draws one still frame when the visitor prefers reduced motion.

type Vec3 = [number, number, number];

const POINTS = 1100;
const NODES = 46;
const ARCS = 26;
const TAU = Math.PI * 2;

const CYAN_DARK: [number, number, number] = [34, 211, 238];
const AMBER_DARK: [number, number, number] = [251, 191, 36];
const CYAN_LIGHT: [number, number, number] = [8, 120, 150];
const AMBER_LIGHT: [number, number, number] = [190, 105, 6];

function fibonacciSphere(n: number): Vec3[] {
  const pts: Vec3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return pts;
}

// Small deterministic PRNG so server and every visit draw the same layout.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalize(v: Vec3): Vec3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}

// Spherical interpolation between two unit vectors, lifted off the surface
// so arcs read as signals flying between nodes rather than surface scratches.
function slerp(a: Vec3, b: Vec3, t: number, lift: number): Vec3 {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const omega = Math.acos(dot);
  const s = Math.sin(omega) || 1;
  const wa = Math.sin((1 - t) * omega) / s;
  const wb = Math.sin(t * omega) / s;
  const h = 1 + lift * Math.sin(Math.PI * t);
  return [
    (a[0] * wa + b[0] * wb) * h,
    (a[1] * wa + b[1] * wb) * h,
    (a[2] * wa + b[2] * wb) * h,
  ];
}

type Arc = {
  a: Vec3;
  b: Vec3;
  lift: number;
  speed: number;
  phase: number;
  amber: boolean;
};

type Ring = {
  tiltX: number;
  tiltZ: number;
  radius: number;
  speed: number;
  sats: number;
  amber: boolean;
};

export function NeuralCore({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rand = mulberry32(20261211);
    const points = fibonacciSphere(POINTS);
    const jitter = points.map(() => rand() * TAU);
    const nodes: Vec3[] = Array.from({ length: NODES }, () =>
      normalize([rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1]),
    );
    const arcs: Arc[] = Array.from({ length: ARCS }, (_, i) => {
      const a = nodes[Math.floor(rand() * NODES)];
      let b = nodes[Math.floor(rand() * NODES)];
      while (b === a) b = nodes[Math.floor(rand() * NODES)];
      return {
        a,
        b,
        lift: 0.12 + rand() * 0.28,
        speed: 0.12 + rand() * 0.22,
        phase: rand(),
        amber: i % 3 === 0,
      };
    });
    const rings: Ring[] = [
      { tiltX: 1.15, tiltZ: 0.35, radius: 1.42, speed: 0.35, sats: 3, amber: false },
      { tiltX: -0.55, tiltZ: -0.9, radius: 1.62, speed: -0.22, sats: 2, amber: true },
      { tiltX: 0.2, tiltZ: 1.25, radius: 1.74, speed: 0.14, sats: 4, amber: false },
    ];

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = true;
    let last = performance.now();
    let time = 0;
    // Pointer parallax, eased toward the target each frame.
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!running) draw();
    };

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
    };

    function draw() {
      if (!ctx || width === 0) return;
      const dark = document.documentElement.classList.contains("dark");
      const cyan = dark ? CYAN_DARK : CYAN_LIGHT;
      const amber = dark ? AMBER_DARK : AMBER_LIGHT;
      const ink = dark ? [235, 245, 255] : [30, 40, 50];
      const rgba = (c: number[], a: number) =>
        `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = dark ? "lighter" : "source-over";

      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.235;
      const focal = 3.2;

      const rotY = time * 0.16 + px * 0.5;
      const rotX = -0.32 + py * 0.3;
      const cY = Math.cos(rotY);
      const sY = Math.sin(rotY);
      const cX = Math.cos(rotX);
      const sX = Math.sin(rotX);

      const project = (v: Vec3) => {
        const x1 = v[0] * cY + v[2] * sY;
        const z1 = -v[0] * sY + v[2] * cY;
        const y2 = v[1] * cX - z1 * sX;
        const z2 = v[1] * sX + z1 * cX;
        const scale = focal / (focal - z2);
        return { x: cx + x1 * R * scale, y: cy + y2 * R * scale, z: z2, s: scale };
      };

      // Core glow.
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.6);
      glow.addColorStop(0, rgba(cyan, dark ? 0.2 : 0.12));
      glow.addColorStop(0.45, rgba(cyan, dark ? 0.06 : 0.04));
      glow.addColorStop(1, rgba(cyan, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Orbit rings, back halves first so the sphere sits inside them.
      const ringPoint = (ring: Ring, a: number): Vec3 => {
        const x = Math.cos(a) * ring.radius;
        const z = Math.sin(a) * ring.radius;
        const y1 = -z * Math.sin(ring.tiltX);
        const z1 = z * Math.cos(ring.tiltX);
        const x2 = x * Math.cos(ring.tiltZ) - y1 * Math.sin(ring.tiltZ);
        const y2 = x * Math.sin(ring.tiltZ) + y1 * Math.cos(ring.tiltZ);
        return [x2, y2, z1];
      };
      const drawRings = (front: boolean) => {
        for (const ring of rings) {
          const color = ring.amber ? amber : cyan;
          ctx.lineWidth = 1;
          const steps = 160;
          let prev = project(ringPoint(ring, 0));
          for (let i = 1; i <= steps; i++) {
            const p = project(ringPoint(ring, (i / steps) * TAU));
            if (p.z >= 0 === front) {
              ctx.strokeStyle = rgba(color, (front ? 0.28 : 0.1) * (dark ? 1 : 1.3));
              ctx.beginPath();
              ctx.moveTo(prev.x, prev.y);
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }
            prev = p;
          }
          for (let k = 0; k < ring.sats; k++) {
            const a = time * ring.speed + (k / ring.sats) * TAU;
            const p = project(ringPoint(ring, a));
            if (p.z >= 0 !== front) continue;
            // Trail.
            for (let t = 1; t <= 14; t++) {
              const q = project(ringPoint(ring, a - Math.sign(ring.speed) * t * 0.025));
              ctx.fillStyle = rgba(color, 0.5 * (1 - t / 14) * (front ? 1 : 0.4));
              ctx.beginPath();
              ctx.arc(q.x, q.y, 1.6 * q.s * (1 - t / 18), 0, TAU);
              ctx.fill();
            }
            const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 10 * p.s);
            g.addColorStop(0, rgba(color, front ? 0.95 : 0.35));
            g.addColorStop(1, rgba(color, 0));
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 10 * p.s, 0, TAU);
            ctx.fill();
          }
        }
      };
      drawRings(false);

      // Scanning band sweeps pole to pole.
      const scanY = Math.sin(time * 0.55) * 1.05;

      // Point cloud with a breathing, rippling surface.
      for (let i = 0; i < points.length; i++) {
        const base = points[i];
        const wave =
          Math.sin(base[1] * 6 + time * 1.4) * 0.025 +
          Math.sin(base[0] * 5 - time * 1.1 + jitter[i]) * 0.02;
        const r = 1 + wave;
        const p = project([base[0] * r, base[1] * r, base[2] * r]);
        const depth = (p.z + 1) / 2;
        const band = Math.max(0, 1 - Math.abs(base[1] - scanY) / 0.08);
        const twinkle = 0.75 + 0.25 * Math.sin(time * 2.2 + jitter[i] * 3);
        const alpha = (0.18 + depth * 0.75) * twinkle + band * 0.6;
        const size = (0.9 + depth * 1.3 + band * 1.1) * p.s;
        ctx.fillStyle = band > 0.05 ? rgba(amber, Math.min(1, alpha)) : rgba(ink, alpha * (dark ? 0.85 : 0.7));
        ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      }

      // Signal arcs with comet pulses.
      for (const arc of arcs) {
        const color = arc.amber ? amber : cyan;
        const head = (time * arc.speed + arc.phase) % 1.6;
        // Faint full path.
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const p = project(slerp(arc.a, arc.b, i / 40, arc.lift));
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = rgba(color, dark ? 0.09 : 0.14);
        ctx.stroke();
        if (head > 1.15) continue;
        // Bright comet tail.
        const tail = 0.22;
        const segs = 18;
        for (let i = 0; i < segs; i++) {
          const t0 = head - tail * (i / segs);
          const t1 = head - tail * ((i + 1) / segs);
          if (t1 < 0 || t0 > 1) continue;
          const a = project(slerp(arc.a, arc.b, Math.max(0, Math.min(1, t0)), arc.lift));
          const b = project(slerp(arc.a, arc.b, Math.max(0, Math.min(1, t1)), arc.lift));
          const fade = 1 - i / segs;
          const depth = (a.z + 1) / 2;
          ctx.strokeStyle = rgba(color, fade * (0.35 + depth * 0.65));
          ctx.lineWidth = (2.2 * fade + 0.4) * a.s;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        if (head <= 1) {
          const p = project(slerp(arc.a, arc.b, head, arc.lift));
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 7 * p.s);
          g.addColorStop(0, rgba(dark ? [255, 255, 255] : color, 0.95));
          g.addColorStop(0.35, rgba(color, 0.6));
          g.addColorStop(1, rgba(color, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 7 * p.s, 0, TAU);
          ctx.fill();
        }
      }

      // Nodes: pulsing hubs on the surface, brighter on the near side.
      for (let i = 0; i < nodes.length; i++) {
        const p = project(nodes[i]);
        if (p.z < -0.2) continue;
        const pulse = 0.5 + 0.5 * Math.sin(time * 2 + i * 1.7);
        const color = i % 4 === 0 ? amber : cyan;
        const depth = (p.z + 1) / 2;
        ctx.strokeStyle = rgba(color, depth * 0.5 * (1 - pulse));
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (2 + pulse * 7) * p.s, 0, TAU);
        ctx.stroke();
        ctx.fillStyle = rgba(color, 0.4 + depth * 0.6);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.8 * p.s, 0, TAU);
        ctx.fill();
      }

      drawRings(true);

      // HUD corner ticks and a slow readout ring.
      ctx.globalCompositeOperation = "source-over";
      const hud = rgba(ink, dark ? 0.22 : 0.3);
      ctx.strokeStyle = hud;
      ctx.lineWidth = 1;
      const m = 10;
      const l = 18;
      for (const [x, y, dx, dy] of [
        [m, m, 1, 1],
        [width - m, m, -1, 1],
        [m, height - m, 1, -1],
        [width - m, height - m, -1, -1],
      ]) {
        ctx.beginPath();
        ctx.moveTo(x, y + dy * l);
        ctx.lineTo(x, y);
        ctx.lineTo(x + dx * l, y);
        ctx.stroke();
      }
      const outer = R * 1.95;
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * TAU - time * 0.05;
        const long = i % 6 === 0;
        const r0 = outer;
        const r1 = outer + (long ? 9 : 4);
        ctx.strokeStyle = rgba(ink, long ? (dark ? 0.28 : 0.35) : dark ? 0.12 : 0.18);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
        ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.stroke();
      }
      // Sweeping arc segment on the readout ring.
      ctx.strokeStyle = rgba(cyan, dark ? 0.6 : 0.7);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, outer - 4, time * 0.6, time * 0.6 + 0.9);
      ctx.stroke();
      ctx.strokeStyle = rgba(amber, dark ? 0.5 : 0.6);
      ctx.beginPath();
      ctx.arc(cx, cy, outer - 4, -time * 0.4 + Math.PI, -time * 0.4 + Math.PI + 0.4);
      ctx.stroke();
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;
      draw();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMotion.matches || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotion = () => {
      if (reduceMotion.matches) {
        stop();
        draw();
      } else start();
    };
    // Redraw the still frame when the theme flips under reduced motion.
    const mo = new MutationObserver(() => {
      if (!running) draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener("change", onMotion);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    time = 4;
    resize();
    start();

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", onMotion);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className={`block h-full w-full ${className}`} />;
}
