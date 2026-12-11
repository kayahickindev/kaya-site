"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { MotionValue } from "framer-motion";
import { NeuralCore } from "./NeuralCore";

// A full-bleed opening and five morphing figures share one WebGL draw.
// Scroll interpolates the same points from the cover into the figure stage.
// Once there, click to advance. Neither idle tabs nor offscreen canvases run.

const TAU = Math.PI * 2;
const HOLD = 4.6;
const MORPH = 2.6;

type Orient = "spin" | "disc" | "face";
type Figure = { name: string; orient: Orient; data: Float32Array };

let webgl2Support: boolean | null = null;
function hasWebGL2() {
  if (webgl2Support === null) {
    try {
      webgl2Support = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      webgl2Support = false;
    }
  }
  return webgl2Support;
}
const noopSubscribe = () => () => {};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rand: () => number) {
  const u = Math.max(1e-6, rand());
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * rand());
}

// Shuffle a figure's points in place, so any prefix of the buffer is an even
// sample of the whole figure (adaptive quality draws a prefix).
function shuffled(data: Float32Array, rand: () => number) {
  for (let i = data.length / 3 - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    for (let k = 0; k < 3; k++) {
      const t = data[i * 3 + k];
      data[i * 3 + k] = data[j * 3 + k];
      data[j * 3 + k] = t;
    }
  }
  return data;
}

function sphere(n: number, rand: () => number) {
  const out = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    // Most points sit on the shell, a few drift inside for depth.
    const k = rand() < 0.86 ? 1 : 0.35 + rand() * 0.55;
    out[i * 3] = Math.cos(th) * r * k;
    out[i * 3 + 1] = y * k;
    out[i * 3 + 2] = Math.sin(th) * r * k;
  }
  return out;
}

function galaxy(n: number, rand: () => number) {
  const out = new Float32Array(n * 3);
  const arms = 3;
  for (let i = 0; i < n; i++) {
    let x: number, y: number, z: number;
    if (rand() < 0.2) {
      // Core bulge.
      x = gaussian(rand) * 0.085;
      y = gaussian(rand) * 0.05;
      z = gaussian(rand) * 0.085;
    } else {
      const r = 0.08 + Math.pow(rand(), 0.75) * 1.12;
      const arm = Math.floor(rand() * arms);
      const spread = (gaussian(rand) * 0.17) / (1 + r * 1.8);
      const a = (arm / arms) * TAU + r * 3.4 + spread * 2.2;
      x = Math.cos(a) * r + gaussian(rand) * 0.03;
      z = Math.sin(a) * r + gaussian(rand) * 0.03;
      y = gaussian(rand) * 0.04 * (1.3 - r);
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function helix(n: number, rand: () => number) {
  const out = new Float32Array(n * 3);
  const turns = 2.6;
  const radius = 0.42;
  const rungs = 34;
  for (let i = 0; i < n; i++) {
    const pick = rand();
    let x: number, y: number, z: number;
    if (pick < 0.78) {
      const t = rand();
      const strand = pick < 0.39 ? 0 : Math.PI;
      const a = t * turns * TAU + strand;
      const jitter = 0.045;
      x = Math.cos(a) * radius + gaussian(rand) * jitter;
      z = Math.sin(a) * radius + gaussian(rand) * jitter;
      y = (t - 0.5) * 2.3 + gaussian(rand) * jitter * 0.5;
    } else {
      const k = Math.floor(rand() * rungs);
      const t = (k + 0.5) / rungs;
      const a = t * turns * TAU;
      const s = rand() * 2 - 1;
      x = Math.cos(a) * radius * s;
      z = Math.sin(a) * radius * s;
      y = (t - 0.5) * 2.3 + gaussian(rand) * 0.008;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

function torusKnot(n: number, rand: () => number) {
  const out = new Float32Array(n * 3);
  const p = 2;
  const q = 3;
  const tube = 0.13;
  const scale = 0.36;
  for (let i = 0; i < n; i++) {
    const t = rand() * TAU;
    const curve = (u: number) => {
      const r = 2 + Math.cos(q * u);
      return [r * Math.cos(p * u), r * Math.sin(p * u), -Math.sin(q * u)];
    };
    const c = curve(t);
    const d = curve(t + 0.001);
    // Frame around the curve tangent for the tube offset.
    let tx = d[0] - c[0];
    let ty = d[1] - c[1];
    let tz = d[2] - c[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl;
    ty /= tl;
    tz /= tl;
    let nx = -ty;
    let ny = tx;
    let nz = 0;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl;
    ny /= nl;
    nz /= nl;
    const bx = ty * nz - tz * ny;
    const by = tz * nx - tx * nz;
    const bz = tx * ny - ty * nx;
    const a = rand() * TAU;
    const rr = tube * (0.85 + rand() * 0.15);
    const ox = (Math.cos(a) * nx + Math.sin(a) * bx) * rr;
    const oy = (Math.cos(a) * ny + Math.sin(a) * by) * rr;
    const oz = (Math.cos(a) * nz + Math.sin(a) * bz) * rr;
    out[i * 3] = c[0] * scale + ox;
    out[i * 3 + 1] = c[1] * scale + oy;
    out[i * 3 + 2] = c[2] * scale + oz;
  }
  return out;
}

function monogram(n: number, rand: () => number, family: string) {
  const out = new Float32Array(n * 3);
  const w = 640;
  const h = 320;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return sphere(n, rand);
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 270px ${family}`;
  g.fillText("KH", w / 2, h / 2 + 8);
  const img = g.getImageData(0, 0, w, h).data;
  const hits: number[] = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (img[(y * w + x) * 4 + 3] > 140) hits.push(x, y);
    }
  }
  if (hits.length === 0) return sphere(n, rand);
  const count = hits.length / 2;
  const scale = 2.6 / w;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(rand() * count);
    const x = hits[k * 2] + rand() * 2;
    const y = hits[k * 2 + 1] + rand() * 2;
    out[i * 3] = (x - w / 2) * scale;
    out[i * 3 + 1] = -(y - h / 2) * scale;
    // Pulled toward the viewer so the monogram reads bright and large.
    out[i * 3 + 2] = 0.55 + (rand() - 0.5) * 0.16;
  }
  return out;
}

const VERT = `#version 300 es
precision highp float;
in vec3 aFrom;
in vec3 aTo;
in vec4 aRand;
uniform float uProgress;
uniform float uTravel;
uniform float uFigureCount;
uniform vec2 uTilt;
uniform float uTime;
uniform mat3 uMatFrom;
uniform mat3 uMatTo;
uniform float uScale;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uDpr;
uniform float uDark;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
out vec3 vColor;
out float vAlpha;

vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}

float easeInOut(float t){
  return t<0.5 ? 4.0*t*t*t : 1.0-pow(-2.0*t+2.0,3.0)/2.0;
}

// A tilted toroidal current. Thin braided streams share a much wider halo.
void opening(out vec2 point, out float size, out vec3 ink, out float alpha) {
  float angle = 6.283185 * aRand.x + uTime * (0.033 + 0.01 * aRand.y);
  float lane = floor(aRand.z * 54.0) / 54.0;
  float phase = angle * 3.0 + lane * 5.0 - uTime * 0.27;
  float outer = pow(aRand.y, 4.0);
  float ripple = sin(phase) * 0.067 + cos(2.0 * angle - 4.0 * lane + uTime * 0.17) * 0.049;
  float radius = 0.96 + ripple + lane * 0.21 + outer * (aRand.w - 0.32) * 0.94;
  float front = 0.5 - 0.5 * sin(angle + 0.6);
  float phone = 1.0 - smoothstep(0.76,1.22,uRes.x/uRes.y);
  vec2 ellipse = vec2(cos(angle),sin(angle)) * radius;
  ellipse.y += ellipse.x * mix(0.39,0.20,phone);
  point = ellipse * uRes * mix(vec2(0.46,0.32), vec2(0.62,0.31),phone);
  point += uTilt * (0.25 + front + outer) * 12.0;
  float filament = 0.5 + 0.5 * cos(phase * 2.0 + lane * 8.0);
  size = (1.15 + aRand.w * 1.7 + 0.95 * front + 5.5 * pow(outer, 6.0)) * mix(1.0,0.78,phone);
  ink = mix(uC1,uC2,filament * 0.8 + 0.2 * front);
  if (aRand.w > 0.89) ink = uC3;
  alpha = (0.38 + 0.50 * filament + 0.24 * front) * (1.0 - 0.82 * outer);
  alpha *= 0.74 + 0.26 * sin(uTime * 1.5 + aRand.w * 80.0);
}

vec2 repel(vec2 point, out float push) {
  vec2 delta = point - uMouse;
  float dist = length(delta);
  push = 1.0 - smoothstep(0.0,105.0,dist);
  return point + delta / max(dist, 0.001) * push * push * 32.0;
}

void main(){
  float path = smoothstep(0.28 + 0.095*aRand.x,0.88,uTravel);
  vec2 start = vec2(0.0);
  vec3 ink = vec3(0.0);
  float opacity = 0.0;
  float diameter = 1.0;
  float push;
  if (path < 1.0) {
    opening(start,diameter,ink,opacity);
    if (path == 0.0) {
      vec2 point = repel(start,push);
      gl_Position = vec4(2.0 * point / uRes, 0.0, 1.0);
      gl_PointSize = diameter * uDpr * (1.0 + 0.7 * push);
      vAlpha = opacity;
      vColor = mix(ink,uC3,push);
      return;
    }
  }
  float delay = aRand.x * 0.4;
  float p = clamp((uProgress - delay) / 0.6, 0.0, 1.0);
  float e = easeInOut(p);

  vec3 from = uMatFrom * aFrom;
  vec3 to = uMatTo * aTo;
  vec3 pos = mix(from, to, e);

  // Mid-flight the cloud billows through a noise field, then settles.
  float flight = sin(p * 3.14159265);
  float t = uTime * 0.18;
  vec3 q = pos * 1.2;
  vec3 n = vec3(
    snoise(q + vec3(0.0, 0.0, t)),
    snoise(q + vec3(19.1, 7.3, t)),
    snoise(q + vec3(-11.7, 31.9, t))
  );
  pos += n * (0.018 + flight * (0.32 + aRand.y * 0.25));

  float focal = 3.4;
  float persp = focal / (focal - pos.z);
  vec2 screen = pos.xy * persp * uScale;

  screen.y += uRes.y * 0.112;
  // Wind the outer strands around the settling core.
  float curve = sin(3.14159 * path);
  float theta = curve * (0.71 + 1.23 * aRand.z);
  mat2 twist = mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
  vec2 swirl = twist * (start / uRes) * uRes;
  screen = mix(swirl,screen,pow(path,4.0));
  screen += n.xy * (sin(path * 3.14159) * uScale * 0.16);
  screen = repel(screen,push);

  gl_Position = vec4(screen / (uRes * 0.5), 0.0, 1.0);

  float depth = clamp((pos.z + 1.2) / 2.4, 0.0, 1.0);
  // A scan band sweeps through the figure, top to bottom and back.
  float scanY = sin(uTime * 0.5) * 1.25;
  float scanDistance = (pos.y - scanY) * 7.0;
  float band = exp(-scanDistance * scanDistance);
  float size = (0.8 + aRand.y * 1.7) * persp * (0.65 + depth * 0.7);
  size *= 1.0 + push * 1.4 + flight * 0.35 + band * 0.6;
  gl_PointSize = max(1.0, mix(diameter,size * 1.5,path) * uDpr);

  vec3 base = aRand.w > 0.86 ? uC2 : uC1;
  if (aRand.w > 0.965) base = uC3;
  vColor = mix(base, uC3, push * 0.8 * uDark);
  vColor = mix(vColor, uC2, band * 0.85);
  float twinkle = 0.65 + 0.35 * sin(uTime * 2.3 + aRand.z * 60.0);
  float light = mix(0.18, 0.23, 1.0 - uDark) + depth * depth * mix(0.75, 0.8, 1.0 - uDark);
  vColor = mix(ink,vColor,path);
  vAlpha = mix(opacity,light * twinkle + push * 0.45 + band * 0.5,path);
  vAlpha *= 1.0 + 1.5 * curve;
  if (float(gl_VertexID) >= uFigureCount) vAlpha *= 1.0 - smoothstep(0.65,0.99,path);
}
`;

const FRAG = `#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
out vec4 outColor;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  float core = 1.0 - smoothstep(0.0, 0.5, d);
  float a = core * clamp(vAlpha, 0.0, 1.0);
  outColor = vec4(vColor * a, a);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

function rotation(yaw: number, pitch: number) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cx = Math.cos(pitch);
  const sx = Math.sin(pitch);
  // Column-major mat3 for R = Rx(pitch) * Ry(yaw).
  return new Float32Array([
    cy,
    sx * sy,
    -cx * sy,
    0,
    cx,
    sx,
    sy,
    -sx * cy,
    cx * cy,
  ]);
}

export function ParticleMorph({ travel }: { travel: MotionValue<number> }) {
  const supported = useSyncExternalStore(noopSubscribe, hasWebGL2, () => true);
  const glRef = useRef<HTMLCanvasElement>(null);

  const captionRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!supported) return;
    const canvas = glRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      premultipliedAlpha: true,
      alpha: true,
    });
    if (!gl) return;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const small = Math.min(window.innerWidth, window.innerHeight) < 640;
    // The full-bleed cover needs more samples than the compact figures.
    const N = small ? 32000 : 76000;
    const rand = mulberry32(20261211);

    const family =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--font-geist-sans")
        .trim() || "system-ui, sans-serif";

    const figures: Figure[] = [
      { name: "sphere", orient: "spin", data: sphere(N, rand) },
      { name: "spiral galaxy", orient: "disc", data: galaxy(N, rand) },
      { name: "double helix", orient: "spin", data: helix(N, rand) },
      { name: "torus knot (2,3)", orient: "spin", data: torusKnot(N, rand) },
      { name: "kh monogram", orient: "face", data: monogram(N, rand, family) },
    ];

    for (const f of figures) shuffled(f.data, rand);
    const buffers = figures.map((f) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, f.data, gl.STATIC_DRAW);
      return b;
    });
    const randData = new Float32Array(N * 4);
    for (let i = 0; i < randData.length; i++) randData[i] = rand();
    const randBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuf);
    gl.bufferData(gl.ARRAY_BUFFER, randData, gl.STATIC_DRAW);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const locFrom = gl.getAttribLocation(prog, "aFrom");
    const locTo = gl.getAttribLocation(prog, "aTo");
    const locRand = gl.getAttribLocation(prog, "aRand");
    gl.enableVertexAttribArray(locFrom);
    gl.enableVertexAttribArray(locTo);
    gl.enableVertexAttribArray(locRand);
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuf);
    gl.vertexAttribPointer(locRand, 4, gl.FLOAT, false, 0, 0);

    const bindPair = (a: number, b: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[a]);
      gl.vertexAttribPointer(locFrom, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[b]);
      gl.vertexAttribPointer(locTo, 3, gl.FLOAT, false, 0, 0);
    };

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const U = {
      figureCount: u("uFigureCount"),
      travel: u("uTravel"),
      tilt: u("uTilt"),
      progress: u("uProgress"),
      time: u("uTime"),
      matFrom: u("uMatFrom"),
      matTo: u("uMatTo"),
      scale: u("uScale"),
      res: u("uRes"),
      mouse: u("uMouse"),
      dpr: u("uDpr"),
      dark: u("uDark"),
      c1: u("uC1"),
      c2: u("uC2"),
      c3: u("uC3"),
    };

    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = true;
    let last = performance.now();
    let time = 0;
    let from = 0;
    let to = from;
    let phaseStart = 0;
    let morphing = false;
    let yaw = 0.6;
    // Adaptive quality: a device that can't hold ~50fps draws fewer particles.
    // Every figure is shuffled, so a prefix is an even thinning.
    let drawCount = N;
    let sampleFrames = 0;
    let sampleTime = 0;
    let mx = 1e5;
    let my = 1e5;
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;

    const setCaption = () => {
      if (!captionRef.current) return;
      const f = figures[morphing ? to : from];
      const idx = String((morphing ? to : from) + 1).padStart(2, "0");
      captionRef.current.textContent = `fig. ${idx} / ${f.name}`;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(
        window.devicePixelRatio || 1,
        1.75,
        Math.sqrt(4_000_000 / Math.max(1, rect.width * rect.height)),
      );
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (!running) render();
    };

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      tx = (x / rect.width - 0.5) * 2;
      ty = (y / rect.height - 0.5) * 2;
      const inside =
        x >= -40 && y >= -40 && x <= rect.width + 40 && y <= rect.height + 40;
      mx = inside ? x - rect.width / 2 : 1e5;
      my = inside ? rect.height / 2 - y : 1e5;
    };
    const onLeave = () => {
      tx = 0;
      ty = 0;
      mx = 1e5;
      my = 1e5;
    };
    const advance = () => {
      if (reduceMotion.matches || travel.get() < 0.75) return;
      if (morphing) return;
      to = (from + 1) % figures.length;
      morphing = true;
      phaseStart = time;
      bindPair(from, to);
      setCaption();
    };

    function render() {
      if (!gl || width === 0) return;
      const dark = document.documentElement.classList.contains("dark");
      const position = travel.get();
      const phase = reduceMotion.matches ? Number(position > 0.55) : position;
      if (phase < 0.75 && !morphing) phaseStart = time;
      let progress = 0;
      if (morphing) {
        progress = Math.min(1, (time - phaseStart) / MORPH);
        if (progress >= 1) {
          from = to;
          morphing = false;
          phaseStart = time;
          progress = 0;
          bindPair(from, from);
          setCaption();
        }
      } else if (!reduceMotion.matches && time - phaseStart > HOLD) {
        advance();
      }

      const orient = (o: Orient) => {
        if (o === "face") return rotation(px * 0.35, py * 0.25);
        // The galaxy lies in its own plane: spin it about its axis, then
        // lean it toward the viewer so the arms read.
        if (o === "disc")
          return rotation(-time * 0.22 + px * 0.4, -1.05 + py * 0.3);
        return rotation(yaw + px * 0.6, -0.28 + py * 0.32);
      };

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (dark) gl.blendFunc(gl.ONE, gl.ONE);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      const figureCount = small ? 14000 : 26000;
      gl.uniform1f(U.figureCount, figureCount);
      gl.uniform1f(U.travel, phase);
      gl.uniform2f(U.tilt, px, py);
      gl.uniform1f(U.progress, morphing ? progress : 0);
      gl.uniform1f(U.time, time);
      gl.uniformMatrix3fv(U.matFrom, false, orient(figures[from].orient));
      gl.uniformMatrix3fv(
        U.matTo,
        false,
        orient(figures[morphing ? to : from].orient),
      );
      gl.uniform1f(U.scale, Math.min(width * 0.34, height * 0.244));
      gl.uniform2f(U.res, width, height);
      gl.uniform2f(U.mouse, mx, my);
      gl.uniform1f(U.dpr, dpr);
      gl.uniform1f(U.dark, dark ? 1 : 0);
      if (dark) {
        gl.uniform3f(U.c1, 0.06, 0.555, 0.71);
        gl.uniform3f(U.c2, 0.34, 0.92, 0.98);
        gl.uniform3f(U.c3, 1, 1, 1);
      } else {
        gl.uniform3f(U.c1, 0.05, 0.6, 0.68);
        gl.uniform3f(U.c2, 0.02, 0.31, 0.42);
        gl.uniform3f(U.c3, 20 / 255, 28 / 255, 36 / 255);
      }
      gl.drawArrays(
        gl.POINTS,
        0,
        phase >= 0.99 ? Math.min(drawCount, figureCount) : drawCount,
      );
    }

    const frame = (now: number) => {
      const raw = (now - last) / 1000;
      const dt = Math.min(0.05, raw);
      last = now;
      if (raw < 0.5) {
        sampleFrames++;
        sampleTime += raw;
        if (sampleTime > 2) {
          if (sampleFrames / sampleTime < 50 && drawCount > N / 3) {
            drawCount = Math.max(
              Math.floor(N / 3),
              Math.floor(drawCount * 0.7),
            );
          }
          sampleFrames = 0;
          sampleTime = 0;
        }
      }
      time += dt;
      yaw += dt * 0.14;
      px += (tx - px) * 0.05;
      py += (ty - py) * 0.05;
      render();
      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running || reduceMotion.matches || !visible || document.hidden)
        return;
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
      if (visible && reduceMotion.matches) render();
      else if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotion = () => {
      if (reduceMotion.matches) {
        stop();
        render();
      } else start();
    };
    const mo = new MutationObserver(() => {
      if (!running) render();
    });
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener("change", onMotion);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", advance);

    let onCover = travel.get() <= 0.55;
    const onTravel = (position: number) => {
      if (captionRef.current) {
        captionRef.current.style.opacity = String(
          Math.min(1, Math.max(0, (position - 0.74) * 4)),
        );
      }
      const nextCover = position <= 0.55;
      if (reduceMotion.matches && visible && nextCover !== onCover) render();
      onCover = nextCover;
    };
    const unsubscribe = travel.on("change", onTravel);
    onTravel(travel.get());
    bindPair(from, from);
    setCaption();
    time = 1;
    resize();
    start();

    return () => {
      stop();
      unsubscribe();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", onMotion);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", advance);
      for (const b of buffers) gl.deleteBuffer(b);
      gl.deleteBuffer(randBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [supported, travel]);

  if (!supported) return <NeuralCore className="opacity-20" />;

  return (
    <>
      <canvas
        ref={glRef}
        aria-hidden
        className="absolute inset-0 block h-full w-full"
      />
      <span
        ref={captionRef}
        aria-hidden
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em]"
      />
    </>
  );
}
