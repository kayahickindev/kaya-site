"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { MotionValue } from "framer-motion";
import { ramp } from "./aperture";
import type { ContributionCalendar } from "@/lib/github-contributions";
import { createSkyline } from "./Skyline";
import { NeuralCore } from "./NeuralCore";

// A full-bleed opening and five morphing figures share one WebGL draw.
// Scroll interpolates the same points from the cover into the figure stage.
// Scrubbing changes only uniforms and the current pair of vertex buffers.

const TAU = Math.PI * 2;

type Orient = "spin" | "helix" | "knot" | "disc" | "face";
type Figure = { orient: Orient; data: Float32Array };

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

uniform float uIntro;
uniform vec2 uCenter;
uniform float uMobile;
out float vSoft;
out vec3 vRay;

mat2 turn(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

vec2 lens(vec2 point, out float light) {
  vec2 delta = point - uMouse;
  float d = length(delta);
  float bend = 1.0 - smoothstep(0., 165., d);
  float repel = 1.0 - smoothstep(0., 82., d);
  light = bend * smoothstep(0.,32.,d);
  vec2 direction = delta / max(d,.01);
  return point + direction * (36. * repel * repel - 13. * light)
               + vec2(-direction.y,direction.x) * light * 18.;
}

void drawPoint(vec2 point, float size, vec3 color, float alpha) {
  gl_Position = vec4(2. * point / uRes,0.,1.);
  gl_PointSize = max(1., size * uDpr);
  vColor = color;
  vAlpha = alpha;
}

// The outer edge comes into focus a little later than the inner filaments.
void opening(out vec2 point, out float size, out vec3 ink, out float alpha) {
  float angle = 6.283185 * aRand.x + uTime * (0.033 + 0.01 * aRand.y);
  float lane = floor(aRand.z * 54.) / 54.;
  float phase = angle * 3. + lane * 5. - uTime * .27;
  float outer = pow(aRand.y, 4.);
  float ripple = sin(phase) * .067 + cos(2. * angle - 4. * lane + uTime * .17) * .049;
  float radius = .96 + ripple + lane * .21 + outer * (aRand.w - .32) * .94;
  float front = .5 - .5 * sin(angle + .6);
  float phone = 1. - smoothstep(.76,1.22,uRes.x/uRes.y);
  float scatter = 1. - smoothstep(.04 + .38*aRand.y, 1.42 + .47*aRand.z, uIntro);
  float roll = angle - scatter * (1.4 + .85 * aRand.w);
  vec2 ellipse = vec2(cos(roll),sin(roll)) * radius;
  ellipse.y += ellipse.x * mix(.39,.20,phone);
  point = ellipse * uRes * mix(vec2(.46,.32), vec2(.62,.31),phone);
  vec2 field = vec2(aRand.w-.5,fract(aRand.y*73.41)-.5)*1.22;
  point = mix(point, turn(roll)*field*uRes, scatter);
  point += uTilt * (.22 + front + outer) * 14.;
  float filament = .5 + .5 * cos(phase * 2. + lane * 8.);
  float pulse = pow(.5 + .5*cos(angle - uTime*.52 + .6*lane), 42.);
  float hot = pow(filament, 6.) * (.28 + .65*front + pulse);
  size = (1.16 + aRand.w * 1.48 + 1.07 * front + 4. * pow(outer,6.) + .82*pulse) * mix(1.,.80,phone);
  ink = mix(uC1,uC2, .6*filament + .32*front);
  ink = mix(ink,uC3,clamp((hot + pulse*.43)*(.37+.63*uDark),0.,1.));
  alpha = (.35 + .37*filament + .19*front + hot*.5 + pulse*.4)*(1. - .83*outer);
  alpha *= (1. - .48*scatter) * (.7 + .3 * aRand.w);
}

void main() {
  vSoft=0.;
  vRay=vec3(0.);
  float beat=uTravel;
  float phone=uMobile;
  float dolly=smoothstep(0.,.84,beat);
  float loop=smoothstep(5.12,5.96,beat);
  float id=float(gl_VertexID);
  float push;
  if ((beat<.84 && (beat<.16 || id>=uFigureCount || aRand.w>dolly*1.9)) || beat>=5.96 || (loop>0. && (id>=uFigureCount||aRand.w<loop))) {
    vec2 point;
    float size,alpha;
    vec3 ink;
    opening(point,size,ink,alpha);
    if(aRand.w<.083) {
      bool close=aRand.w<.0036;
      vSoft=close?1.:0.;
      vec2 field=vec2(aRand.x-.5,aRand.z-.5)*1.13;
      point=field*uRes+(uTilt+vec2(sin(uTime*.15+6.*aRand.z)*.3,dolly*(1.-loop)))*(close?46.:4.);
      size=close?8.+aRand.y*19.:1.+aRand.y*1.65;
      alpha=(close?.11:.28)*(.5+.5*aRand.y);
      ink=uC2;
    }
    if(beat<1.) {
      // Advance along the optical axis. Near strands overtake the camera
      // before the far rim. A long field of radial trails lies beyond it.
      float depth=.27+.78*aRand.z+.08*sin(6.28318*aRand.x);
      float zoom=1./max(.08,1.-dolly*dolly*1.62*depth);
      point=turn(.43*dolly)*(point/uRes)*uRes*zoom;
      point.x*=1.-.22*dolly;
      alpha*=1.+dolly;
      size*=min(2.8,zoom);
      if(aRand.y<.46 && dolly>.035){
        float flight=smoothstep(.035,.43,dolly);
        float ray=floor(aRand.x*1460.)/1460.*6.283185;
        float k=fract(sin(floor(aRand.x*1460.)*7.52)*271.91);
        float z=fract(k-.83*dolly+.06*aRand.z);
        float r=(.032+.17*k)/(.07+z)*(1.+aRand.z*.18+aRand.y*.57);
        vec2 tunnel=turn(ray+.12*dolly)*vec2(r,0.);
        tunnel.y*=.82;
        vec2 vanishing=uCenter/uRes;
        point=mix(point,(tunnel+vanishing)*uRes,flight);
        size=mix(size,(1.15+2.45*r)*(.55+aRand.w),flight);
        alpha=mix(alpha,(.22+.76*k)*(.64+aRand.w*.5)*smoothstep(.07,.18,r),flight);
        if(aRand.y<.16) {
          float stretch=flight*smoothstep(.06,.52,r);
          vRay=vec3(normalize(tunnel*vec2(1.,-1.)*uRes),stretch);
          size+=stretch*(10.+aRand.w*16.);
        }
      }
      alpha*=1.-smoothstep(.48,.985,dolly);
    }else{
      point=mix(uCenter+point*.24,point,loop);
      alpha*=smoothstep(.0,.62,loop);
    }
    point=lens(point,push);
    vec2 axis=mix(vec2(.28,.176),vec2(.45,.197),phone);
    float edge=length(point/uRes/axis);
    float guard=beat<1.?smoothstep(.4,.95,uIntro)*(1.-smoothstep(.28,.54,beat)):smoothstep(5.36,5.83,beat);
    alpha*=mix(1.,smoothstep(.94,1.44,edge),guard);
    if(beat<1.)alpha*=1.-smoothstep(.40,.52,beat)*mix(1.-smoothstep(-.02,.09,point.x/uRes.x),1.-smoothstep(.0,.09,point.y/uRes.y),phone);
    if(beat>5.) {
      alpha*=smoothstep(-.42,-.34,point.y/uRes.y);
      float button=length((point/uRes+vec2(0.,.2*(1.-smoothstep(5.14,5.96,beat))))/vec2(mix(.146,.49,phone),.065));
      alpha*=smoothstep(1.,1.45,button);
    }
    drawPoint(point,size*(1.+.48*push),mix(ink,uC3,push*.84),alpha*(1.+push));
    return;
  }
  float p=smoothstep(.26*aRand.x,.74+.26*aRand.x,uProgress);
  float flight=sin(p*3.14159);
  vec3 pos=mix(uMatFrom*aFrom,uMatTo*aTo,p);
  float t=uTime*.18;
  if(flight>.001){
    vec3 q=pos*1.2+vec3(0.,0.,t);
    vec3 n=vec3(snoise(q),snoise(q+vec3(19.1,7.3,0.)),snoise(q+vec3(-11.7,31.9,0.)));
    pos+=n*flight*(.20+aRand.y*.25);
  }
  pos+=.011*sin(pos.yzx*5.+t*4.+aRand.xyz*3.);
  float persp=3.4/(3.4-pos.z);
  vec2 point=pos.xy*persp*uScale+uCenter;
  point=lens(point,push);
  float depth=clamp((pos.z+1.2)/2.4,0.,1.);
  float band=exp(-pow(abs(pos.y-sin(uTime*.5)*1.25)*7.,2.));
  float size=(1.15+aRand.y*2.1)*persp*(.56+depth*.8)*(1.+flight*.3+band*.48);
  vec3 ink=mix(uC1,uC2,.16+smoothstep(.68,1.,aRand.w)+.4*band);
  if(aRand.w>.974)ink=uC3;
  float alpha=(.24+depth*depth*.88+band*.29)*(.78+.22*sin(uTime*1.9+aRand.z*60.));
  vec2 uv=vec2(.5)+point/uRes*vec2(1.,-1.);
  // Keep quiet negative space for the active reading column and glass header.
  alpha*=smoothstep(mix(.10,.15,phone),mix(.15,.19,phone),uv.y);
  if(beat<3.){
    float gap=mix(smoothstep(.495,.56,uv.x),1.-smoothstep(.44,.505,uv.y),phone);
    float reverse=mix(1.-smoothstep(.44,.53,uv.x),smoothstep(.57,.65,uv.y),phone);
    alpha*=mix(1.,gap,smoothstep(.39,.54,beat)*(1.-smoothstep(1.38,1.58,beat)));
    alpha*=mix(1.,reverse,smoothstep(1.44,1.68,beat));
    alpha*=smoothstep(.27,.49,beat)*(1.-smoothstep(2.19,2.57,beat));
    alpha*=smoothstep(.32,.44,beat)*mix(.32,1.,smoothstep(.39,.68,beat));
  }else {
    float split=mix(smoothstep(.43,.53,uv.x),smoothstep(.48,.54,uv.y),phone);
    float quiet=split*(1.-smoothstep(mix(.57,.63,phone),mix(.63,.685,phone),uv.y));
    alpha*=mix(quiet,1.,smoothstep(4.24,4.55,beat));
    alpha*=1.+.62*exp(-pow(abs(beat-4.55)*3.,2.));
    alpha*=smoothstep(3.4,3.89,beat)*(1.-loop);
    alpha*=1.-smoothstep(.64,.69,uv.y)*smoothstep(4.55,4.91,beat);
    point+=loop*turn(aRand.z*6.283185)*vec2(aRand.y*uScale,0.);
    if(beat>5.)alpha*=1.-smoothstep(.34,.63,loop);
  }
  drawPoint(point,size*(1.+.48*push),mix(ink,uC3,push*.84),alpha*(1.+push));
}
`;

const FRAG = `#version 300 es
precision mediump float;
in vec3 vColor;
in float vAlpha;
in float vSoft;
in vec3 vRay;
out vec4 outColor;
void main(){
  vec2 c = gl_PointCoord - 0.5;
  if(vRay.z>0.) {
    c=vec2(dot(c,vRay.xy),dot(c,vec2(-vRay.y,vRay.x))*(1.+vRay.z*10.));
  }
  float d = length(c);
  float core = 1.0 - smoothstep(0.0, 0.5, d);
  float a = mix(core, core*core, vSoft) * clamp(vAlpha, 0.0, 1.0);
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

function rotation(yaw: number, pitch: number, roll = 0) {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cx = Math.cos(pitch);
  const sx = Math.sin(pitch);
  const cz = Math.cos(roll),
    sz = Math.sin(roll);
  // Column-major mat3 for R = Rz(roll) * Rx(pitch) * Ry(yaw).
  return new Float32Array([
    cz * cy - sz * sx * sy,
    sz * cy + cz * sx * sy,
    -cx * sy,
    -sz * cx,
    cz * cx,
    sx,
    cz * sy + sz * sx * cy,
    sz * sy - cz * sx * cy,
    cx * cy,
  ]);
}

export function ParticleMorph({
  travel,
  calendar,
}: {
  travel: MotionValue<number>;
  calendar: ContributionCalendar | null;
}) {
  const supported = useSyncExternalStore(noopSubscribe, hasWebGL2, () => true);
  const glRef = useRef<HTMLCanvasElement>(null);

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
      { orient: "spin", data: sphere(N, rand) },
      { orient: "disc", data: galaxy(N, rand) },
      { orient: "helix", data: helix(N, rand) },
      { orient: "knot", data: torusKnot(N, rand) },
      { orient: "face", data: monogram(N, rand, family) },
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
      intro: u("uIntro"),
      center: u("uCenter"),
      mobile: u("uMobile"),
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

    let pair = -1;
    const started = performance.now();
    let introDone = window.scrollY > 0;
    const skyline = calendar ? createSkyline(gl, calendar, compile) : undefined;
    gl.bindVertexArray(vao);
    const stage = canvas.closest<HTMLElement>("[data-story]");
    if (!stage) return;
    const grids = stage.querySelectorAll<SVGSVGElement>("[data-weeks]");
    const stills = stage.querySelectorAll<HTMLCanvasElement>("[data-still]");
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
      skyline?.measure(grids, rect);
      if (!running) render();
    };
    let pointerX = 1e5,
      pointerY = 1e5;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || reduceMotion.matches) return;
      tx = (e.clientX / width) * 2 - 1;
      ty = 1 - (e.clientY / height) * 2;
      pointerX = e.clientX - width / 2;
      pointerY = height / 2 - e.clientY;
      if (mx === 1e5) {
        mx = pointerX;
        my = pointerY;
      }
    };
    const onLeave = () => {
      tx = ty = 0;
      pointerX = pointerY = mx = my = 1e5;
    };

    function draw(beat: number, now: number) {
      if (!gl || width === 0) return;
      const dark = document.documentElement.classList.contains("dark");
      const reduced = reduceMotion.matches;
      // If the feed is unavailable, keep the existing art and metrics in view.
      if (!skyline && beat > 2 && beat < 4) beat = beat < 3 ? 2 : 4;
      const phone = width <= 736 || width / height <= 0.8;
      // Project a camera path through five point clouds. The calendar has
      // its own depth pass between the galaxy and the helix.
      const orbit = ramp(1.19, 1.84, beat);
      const knot = ramp(4.04, 4.56, beat);
      const sign = ramp(4.55, 4.97, beat);
      const from = beat < 3 ? 0 : beat < 4.55 ? 2 : 3;
      const to = from + 1;
      if (pair !== from) {
        bindPair(from, to);
        pair = from;
      }
      const progress = from === 0 ? orbit : from === 2 ? knot : sign;
      const approach = ramp(0.31, 0.94, beat);
      const mix = (a: number, b: number, p: number) => a + (b - a) * p;
      let x, y, scale;
      if (beat < 3) {
        const exit = ramp(2.07, 2.56, beat);
        x = phone ? 0.5 : mix(0.5, mix(0.875, 0.205, orbit), approach);
        y = phone
          ? mix(0.42, mix(0.319, 0.803, orbit), approach)
          : mix(0.5, 0.55, approach);
        const globe = phone
          ? Math.min(0.47 * width, 0.145 * height)
          : Math.min(0.355 * width, 0.385 * height);
        const disc = phone
          ? Math.min(0.53 * width, 0.237 * height)
          : Math.min(0.32 * width, 0.42 * height);
        scale =
          mix(height * 0.045, mix(globe, disc, orbit), approach) *
          (1 + 0.56 * exit);
      } else {
        x = phone ? 0.5 : mix(mix(0.733, 0.326, knot), 0.5, sign);
        y = phone
          ? mix(mix(0.587, 0.464, knot), 0.465, sign)
          : mix(mix(0.355, 0.489, knot), 0.433, sign);
        const strand = phone
          ? Math.min(0.337 * width, 0.134 * height)
          : Math.min(0.162 * width, 0.245 * height);
        const torus = Math.min(0.375 * width, 0.32 * height);
        scale = mix(
          mix(strand, torus, knot),
          Math.min(0.39 * width, 0.318 * height),
          sign,
        );
      }
      const orient = (o: Orient) => {
        if (o === "face") return rotation(px * 0.14, -py * 0.14);
        if (o === "disc")
          return rotation(
            -time * 0.22 + px * 0.4,
            -0.67 - py * 0.14,
            phone ? -0.18 : 0.37,
          );
        if (o === "helix")
          return rotation(
            0.6 + time * 0.18 + px * 0.37,
            -0.12 - py * 0.15,
            phone ? -1.47 : -1.17,
          );
        if (o === "knot")
          return rotation(
            Math.sin(time * 0.23) * 0.53 + px * 0.28,
            -0.32 - py * 0.24,
          );
        return rotation(0.6 + time * 0.14 + px * 0.52, -0.24 - py * 0.23);
      };
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      const figureCount =
        beat < 2.55 ? (small ? 17000 : 51000) : small ? 13500 : 32000;
      gl.uniform1f(U.figureCount, figureCount);
      gl.uniform1f(U.intro, reduced || introDone ? 2 : (now - started) / 1000);
      gl.uniform1f(U.travel, beat);
      gl.uniform2f(U.center, (x - 0.5) * width, (0.5 - y) * height);
      gl.uniform1f(U.mobile, Number(phone));
      gl.uniform2f(U.tilt, px, py);
      gl.uniform1f(U.progress, progress);
      gl.uniform1f(U.time, time);
      gl.uniformMatrix3fv(U.matFrom, false, orient(figures[from].orient));
      gl.uniformMatrix3fv(U.matTo, false, orient(figures[to].orient));
      gl.uniform1f(U.scale, scale);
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
      if (beat < 2.57 || beat > 3.4) {
        gl.drawArrays(
          gl.POINTS,
          0,
          beat < 0.84 || beat > 5.12
            ? drawCount
            : Math.min(drawCount, figureCount),
        );
      }
      if (skyline && beat > 2.18 && beat < 3.84) {
        skyline.draw(beat, width, height, dpr, dark, phone);
        gl.bindVertexArray(vao);
        gl.useProgram(prog);
      }
    }

    function render() {
      const now = performance.now();
      if (reduceMotion.matches && canvas) {
        // Capture static compositions once per resize or theme change, reusing
        // the same context. Leave the opening ring on the visible GL surface.
        for (const still of stills) {
          draw(Number(still.dataset.still), now);
          still.width = canvas.width;
          still.height = canvas.height;
          still.getContext("2d")?.drawImage(canvas, 0, 0);
        }
        draw(0, now);
      } else draw(travel.get(), now);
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
      mx += (pointerX - mx) * 0.22;
      my += (pointerY - my) * 0.22;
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
    for (const target of grids) ro.observe(target);
    const onVisibility = () => (document.hidden ? stop() : start());
    const onMotion = () => {
      if (reduceMotion.matches) {
        stop();
        onLeave();
        px = py = time = 0;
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
    const onTravel = (beat: number) => {
      if (beat > 0) introDone = true;
    };
    const unsubscribe = travel.on("change", onTravel);
    onTravel(travel.get());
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

      for (const b of buffers) gl.deleteBuffer(b);
      skyline?.dispose();
      gl.deleteBuffer(randBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [supported, travel, calendar]);

  if (!supported) return <NeuralCore className="opacity-20" />;

  return (
    <canvas
      ref={glRef}
      aria-hidden
      className="absolute inset-0 block h-full w-full"
    />
  );
}
