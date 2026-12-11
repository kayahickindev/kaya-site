"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { MotionValue } from "framer-motion";
import type { ContributionCalendar } from "@/lib/github-contributions";
import { createSkyline } from "./Skyline";
import { NeuralCore } from "./NeuralCore";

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

const VERT = `#version 300 es
precision highp float;
in vec4 aRand;
uniform float uTravel;
uniform vec2 uTilt;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uDpr;
uniform float uDark;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
out vec3 vColor;
out float vAlpha;
uniform float uIntro;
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
  float phone=uMobile;
  float dolly=smoothstep(0.,.81,uTravel);
  float push;
  vec2 point;
  float size,alpha;
  vec3 ink;
  opening(point,size,ink,alpha);
  if(aRand.w<.083) {
    bool close=aRand.w<.0036;
    vSoft=close?1.:0.;
    vec2 field=vec2(aRand.x-.5,aRand.z-.5)*1.13;
    point=field*uRes+(uTilt+vec2(sin(uTime*.15+6.*aRand.z)*.3,dolly))*(close?46.:4.);
    size=close?8.+aRand.y*19.:1.+aRand.y*1.65;
    alpha=(close?.11:.28)*(.5+.5*aRand.y);
    ink=uC2;
  }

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
    vec2 vanishing=vec2(0.,-.045*dolly);
    point=mix(point,(tunnel+vanishing)*uRes,flight);
    size=mix(size,(1.15+2.45*r)*(.55+aRand.w),flight);
    alpha=mix(alpha,(.22+.76*k)*(.64+aRand.w*.5)*smoothstep(.07,.18,r),flight);
    if(aRand.y<.16) {
      float stretch=flight*smoothstep(.06,.52,r);
      vRay=vec3(normalize(tunnel*vec2(1.,-1.)*uRes),stretch);
      size+=stretch*(10.+aRand.w*16.);
    }
  }
  alpha*=1.-smoothstep(.52,.955,dolly);
  point=lens(point,push);
  vec2 axis=mix(vec2(.28,.176),vec2(.45,.197),phone);
  float edge=length(point/uRes/axis);
  float guard=smoothstep(.4,.95,uIntro)*(1.-smoothstep(.24,.4,uTravel));
  alpha*=mix(1.,smoothstep(.94,1.44,edge),guard);
  alpha*=1.-smoothstep(.46,.56,uTravel);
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
    const canvas = glRef.current;
    const stage = canvas?.closest<HTMLElement>("[data-story]");
    if (!canvas || !stage) return;
    const terrain = stage.querySelector<HTMLElement>("[data-terrain]");
    // The accessible SVG calendar remains available if GPU setup fails.
    stage.setAttribute("data-fallback", "");
    if (!supported) return;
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
    const N = small ? 32000 : 76000;
    const rand = mulberry32(20261211);

    const randData = new Float32Array(N * 4);
    for (let i = 0; i < randData.length; i++) randData[i] = rand();
    const randBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuf);
    gl.bufferData(gl.ARRAY_BUFFER, randData, gl.STATIC_DRAW);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const locRand = gl.getAttribLocation(prog, "aRand");
    gl.enableVertexAttribArray(locRand);
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuf);
    gl.vertexAttribPointer(locRand, 4, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const U = {
      intro: u("uIntro"),
      mobile: u("uMobile"),
      travel: u("uTravel"),
      tilt: u("uTilt"),
      time: u("uTime"),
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
    // The ring is uniformly seeded, so a prefix gives an even thinning.
    let drawCount = N;
    let sampleFrames = 0;
    let sampleTime = 0;
    let mx = 1e5;
    let my = 1e5;
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;

    const started = performance.now();
    let introDone = window.scrollY > 0;
    const still = stage.querySelector<HTMLCanvasElement>("[data-still]");
    const skyline =
      calendar && terrain
        ? createSkyline(
            gl,
            calendar,
            terrain,
            () => {
              if (reduceMotion.matches) render();
            },
            compile,
          )
        : undefined;
    stage.toggleAttribute("data-fallback", !!calendar && !skyline);
    gl.bindVertexArray(vao);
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
      skyline?.measure();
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

    function draw(position: number, now: number, dt: number) {
      if (!gl || !width) return;
      const dark = document.documentElement.classList.contains("dark");
      const phone = width <= 736 || width / height <= 0.8;
      const reduced = reduceMotion.matches;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, dark ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      if (position < 0.56) {
        gl.uniform1f(
          U.intro,
          reduced || introDone ? 2 : (now - started) / 1000,
        );
        gl.uniform1f(U.travel, position);
        gl.uniform1f(U.time, time);
        gl.uniform1f(U.mobile, Number(phone));
        gl.uniform2f(U.tilt, px, py);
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
        gl.drawArrays(gl.POINTS, 0, drawCount);
      }
      if (skyline && position > 0.29) {
        skyline.draw(position, width, height, dpr, dark, phone, dt, reduced);
        gl.bindVertexArray(vao);
        gl.useProgram(prog);
      }
    }

    function render(dt = 0) {
      const now = performance.now();
      if (reduceMotion.matches && canvas && still) {
        draw(1, now, 0);
        if (still.width !== canvas.width) still.width = canvas.width;
        if (still.height !== canvas.height) still.height = canvas.height;
        const context = still.getContext("2d");
        context?.clearRect(0, 0, still.width, still.height);
        context?.drawImage(canvas, 0, 0);
        draw(0, now, 0);
      } else draw(travel.get(), now, dt);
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
      render(dt);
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
    if (terrain) ro.observe(terrain);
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
    const onTravel = (position: number) => {
      if (position > 0) introDone = true;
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

      skyline?.dispose();
      gl.deleteBuffer(randBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [supported, travel, calendar]);

  return (
    <>
      {!supported && <NeuralCore className="opacity-20" />}
      <canvas
        hidden={!supported}
        ref={glRef}
        aria-hidden
        className="absolute inset-0 h-full w-full"
      />
    </>
  );
}
