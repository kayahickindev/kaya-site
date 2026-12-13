"use client";

import { useEffect, useRef, useState } from "react";
import type { Travel } from "./aperture";
import type { ContributionCalendar } from "@/lib/github-contributions";
import { createSkyline } from "./Skyline";
import { mountStillOrbit } from "./StillOrbit";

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
uniform vec2 uWake;
uniform float uFocus;
uniform vec3 uImpact;
uniform float uDpr;
uniform float uDark;
uniform vec3 uC2;
uniform vec3 uC3;
out vec3 vColor;
out float vAlpha;
uniform float uIntro;
uniform float uMobile;
out float vSoft;
out vec3 vRay;
uniform bool uRibbon;
out float vAcross;
const float TAU = 6.2831853;

mat2 turn(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

vec2 lens(vec2 point, out float light) {
  vec2 delta = point - uMouse;
  float d = length(delta);
  vec2 impactDelta = point - uImpact.xy;
  float impactDistance = length(impactDelta);
  float age = uTime - uImpact.z;
  float offsetFromFront = (impactDistance - age * 340.) / 38.;
  float wave = exp(-offsetFromFront * offsetFromFront) * max(0., 1. - age / 1.4) * step(0., age);
  point += impactDelta / max(impactDistance, .01) * wave * 22.;
  // Project onto the recent pointer stroke. The fluid follows fast strokes
  // but a stationary pointer only nudges a narrow edge of the band.
  float speed = min(1.,length(uWake)/90.);
  float along = clamp(dot(-delta,uWake) / max(1.,dot(uWake,uWake)),0.,1.);
  vec2 trail = delta + uWake * along;
  float drag = (1. - smoothstep(0.,104.,length(trail))) * speed * (1. - .84 * along);
  float bend = 1.0 - smoothstep(0., 148., d);
  float repel = 1.0 - smoothstep(0., 82., d);
  light = .67 * bend * smoothstep(0.,27.,d) + wave * .8 + .5*drag;
  vec2 direction = delta / max(d,.01);
  return point + uWake * .31 * drag + direction * (32. * repel * repel - 12. * light)
               * smoothstep(0.,38.,d) + vec2(-direction.y,direction.x) * light * 21.;
}

void drawPoint(vec2 point, float size, vec3 color, float alpha) {
  gl_Position = vec4(2. * point / uRes,0.,1.);
  gl_PointSize = max(1., size * uDpr);
  vColor = color;
  vAlpha = alpha;
}

// Project one continuous, twisting band. The dust, fine strands and their
// soft reflections share a surface, including the pointer and impact fields.
vec2 orbit(float angle, float lane, float drift, out float shimmer) {
  float a = angle - uTime * .095;
  float fold = 2. * a + .83 * sin(a + uTime * .23) + .68 * lane;
  float radius = 1.01 + .033 * sin(a * 3. + .31 * uTime)
      + lane * (.058 + .095 * sin(fold))
      + .016 * sin(fold * 2. + lane * 4.) + drift;
  float depth = cos(fold) * lane;
  float portrait = 1. - smoothstep(.76, 1.26, uRes.x/uRes.y);
  vec2 ellipse = vec2(cos(angle), sin(angle)) * radius;
  ellipse.y += ellipse.x * mix(.43, .19, portrait) + .13 * depth;
  ellipse *= mix(vec2(.458,.34),vec2(.61,.328),portrait);
  ellipse *= 1. - uFocus * (.048 + lane * .029);
  float front = .5 - .5 * sin(angle + .45);
  float focus = pow(.5 + .5 * cos(angle * 2. + lane * .47 - uTime * .38 - .95), 10.);
  shimmer = .15 + .36 * front + .55 * focus + .18 * cos(fold * 2.);
  shimmer += uFocus * (.12 + .69 * pow(.5 + .5*cos(3. * angle - uTime*2.2 + .3*lane), 11.));
  return ellipse * uRes + uTilt * (front + .32 * depth + .48) * 16.;
}

vec3 spectrum(float angle, float lane, float shimmer) {
  float side = .5 + .5 * sin(2. * angle + 1.25 * lane + .18 * uTime);
  vec3 blue = mix(vec3(.16,.28,.85),vec3(.22,.35,1.),uDark);
  vec3 color = mix(blue, uC2, smoothstep(.02,.72,side));
  return mix(color,uC3, smoothstep(.5,1.2,shimmer) * (.46 + .22 * uDark));
}

// Two grazing highlights share the band’s projection and cursor field. A
// strip behind each point traces the distance it has actually travelled.
float beacon(float index) {
  float phase = mix(.58,1.04,uMobile) + uTime * .155;
  return phase + index * (3.39 + .26*sin(uTime * .21));
}

// Each instance traces the circumference as a triangle strip. Wider, faint
// strips glow behind the finer threads without a fullscreen blur pass.
void strand(float dolly) {
  float index = float(gl_InstanceID);
  float angle = TAU * float(gl_VertexID / 2) / 512.;
  float lane = fract(.618034 * index) * 2. - 1.;
  bool gleam = index < 2.;
  float lag = 1. - angle / TAU;
  if (gleam) {
    angle = beacon(index) - lag * .52;
    lane = .28 - index * .66;
  }
  float light, push;
  vec2 center = orbit(angle,lane,0.,light);
  center = turn(.43*dolly) * (center/uRes) * uRes / (1. - .5*dolly);
  center = lens(center,push);
  float side = float(gl_VertexID % 2) * 2. - 1.;
  bool glow = index < 9.;
  float width = glow ? min(96.,min(uRes.x,uRes.y)*.11) : .65 + .68*light;
  if (gleam) width = 2.25 - lag * 1.95;
  vec2 point = center + normalize(center + vec2(.01)) * width * side;
  float pulse = .5 + .5 * cos(4. * angle - uTime * .5 + 24. * lane);
  float gain = glow ? .046 : .06 + .2 * pulse;
  float mask = smoothstep(.35,1.65,uIntro) * (1.-smoothstep(.01,.46,dolly));
  float edge = length(center/uRes/mix(vec2(.32,.185),vec2(.48,.205),uMobile));
  vAcross = side;
  vColor = spectrum(angle,lane,light);
  vAlpha = gain * mask * smoothstep(.9,1.26,edge) * (.29 + light + push) * (.8 + .2 * uDark);
  if (gleam) {
    vColor = mix(uC2,uC3, .75 - .6*lag);
    vAlpha = mask * pow(1.-lag,2.) * .93;
  }
  gl_Position = vec4(2. * point/uRes, 0.,1.);
}

void opening(out vec2 point, out float size, out vec3 ink, out float alpha) {
  float lane = aRand.z * 2. - 1.;
  float outer = pow(aRand.y, 4.);
  float scatter = 1. - smoothstep(.03 + .3*aRand.y, 1.18 + .46*aRand.z, uIntro);
  float angle = TAU * aRand.x + uTime * (.07 + .032 * lane + .09 * outer);
  float light;
  point = orbit(angle, lane, outer * (aRand.w - .4) * .74, light);
  vec2 field = vec2(aRand.w-.5,fract(aRand.y*73.41)-.5)*1.15;
  point = mix(point,turn(angle - 1.7 * scatter)*field*uRes,scatter);
  float glint = pow(.5+.5*cos(angle*3.-uTime*.72+lane*2.), 28.);
  size = (1.05 + aRand.w * 1.5 + .64 * light + 3.5 * pow(outer,6.) + .88*glint)
     * mix(1.,.85,uMobile);
  ink = spectrum(angle,lane,light + .55 * glint);
  alpha = (.27 + .64*light + glint*.51)*(1. - .83*outer);
  alpha *= (1. - .65*scatter) * (.68 + .32 * aRand.w);
}

void main() {
  vSoft=0.;
  vRay=vec3(0.);
  float phone=uMobile;
  float dolly=smoothstep(0.,.81,uTravel);
  vAcross = 0.;
  if(uRibbon) {
    strand(dolly);
    return;
  }
  float push;
  vec2 point;
  float size,alpha;
  vec3 ink;
  if (gl_VertexID < 2) {
    float index = float(gl_VertexID);
    point = orbit(beacon(index), .28 - index * .66, 0., alpha);
    point = turn(.43*dolly) * (point/uRes) * uRes / (1. - .5*dolly);
    point = lens(point,push);
    float appear = smoothstep(.66,1.58,uIntro) * (1.-smoothstep(.01,.38,dolly));
    vRay.z = -1.;
    drawPoint(point,mix(140.,84.,uMobile)*(1.-.25*index)*(1.+.27*uFocus),
              mix(uC2,uC3,.63), appear*(1.-.2*index));
    return;
  }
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
in float vAcross;
uniform bool uRibbon;
out vec4 outColor;
void main(){
  if(uRibbon) {
    float a = (1. - smoothstep(0., 1., abs(vAcross))) * vAlpha;
    outColor = vec4(vColor*a, a);
    return;
  }
  vec2 c = gl_PointCoord - 0.5;
  if (vRay.z < 0.) {
    vec2 q = abs(c);
    float r = length(q);
    float halo = .36 * exp(-r*9.) + .61 * exp(-r*37.);
    float core = 1. - smoothstep(.012,.037,r);
    float spikes = .71 * exp(-q.y * 245. - q.x * 6.) +
                   .46 * exp(-q.x * 310. - q.y * 12.);
    float a = min(1.,halo + core + spikes) * vAlpha * (1.-smoothstep(.35,.5,r));
    outColor = vec4(vColor*a,a);
    return;
  }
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
  onFallback,
}: {
  onFallback: (active: boolean) => void;
  travel: Travel;
  calendar: ContributionCalendar | null;
}) {
  const [lost, setLost] = useState(false);
  const staticRef = useRef<HTMLCanvasElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = glRef.current;
    if (!canvas) return;
    const onLost = (event: Event) => {
      event.preventDefault();
      setLost(true);
    };
    const onRestore = () => setLost(false);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestore);
    return () => {
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestore);
    };
  }, []);

  useEffect(() => {
    const canvas = glRef.current;
    const backup = staticRef.current;
    const stage = canvas?.closest<HTMLElement>("[data-story]");
    if (!canvas || !stage || !backup) return;
    const terrain = stage.querySelector<HTMLElement>("[data-terrain]");
    // The accessible SVG calendar remains available if GPU setup fails.
    const fallback = () => {
      onFallback(true);
      canvas.hidden = true;
      return mountStillOrbit(backup);
    };
    if (lost) return fallback();
    canvas.hidden = false;
    const gl = canvas.getContext("webgl2", {
      antialias: false,
      premultipliedAlpha: true,
      alpha: true,
    });
    if (!gl) return fallback();

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return fallback();
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return fallback();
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
      ribbon: u("uRibbon"),
      time: u("uTime"),
      res: u("uRes"),
      mouse: u("uMouse"),
      impact: u("uImpact"),
      dpr: u("uDpr"),
      dark: u("uDark"),
      wake: u("uWake"),
      focus: u("uFocus"),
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
    let tailX = 1e5;
    let tailY = 1e5;
    let focus = 0;
    const work = stage.querySelector<HTMLElement>("[data-magnet]");
    let hovered = false;
    let focused = false;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    work?.addEventListener("pointerenter", () => { hovered = true; }, options);
    work?.addEventListener("pointerleave", () => { hovered = false; }, options);
    work?.addEventListener("focus", () => { focused = true; }, options);
    work?.addEventListener("blur", () => { focused = false; }, options);
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;

    const started = performance.now();
    let introDone = travel.get() > 0;

    const skyline =
      calendar && terrain
        ? createSkyline(
            gl,
            calendar,
            terrain,
            () => {
              if (reduceMotion.matches) render();
              else start();
            },
            compile,
          )
        : undefined;
    onFallback(!!calendar && !skyline);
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
        tailX = mx = pointerX;
        tailY = my = pointerY;
      }
    };
    let impactX = 0, impactY = 0, impactTime = -10;
    const onImpact = (event: PointerEvent) => {
      if (reduceMotion.matches || travel.get() > .1 || (event.target as HTMLElement).closest("a, button")) return;
      const rect = canvas.getBoundingClientRect();
      impactX = event.clientX - rect.left - width / 2;
      impactY = height / 2 - (event.clientY - rect.top);
      impactTime = time;
    };
    const onLeave = () => {
      tx = ty = 0;
      tailX = tailY = pointerX = pointerY = mx = my = 1e5;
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
        const dx = mx - tailX;
        const dy = my - tailY;
        const weight = Math.min(1, 146 / Math.max(1, Math.hypot(dx, dy)));
        gl.uniform2f(U.wake, dx * weight, dy * weight);
        gl.uniform1f(U.focus, reduced ? 0 : focus);
        gl.uniform3f(U.impact, impactX, impactY, impactTime);
        gl.uniform1f(U.dpr, dpr);
        gl.uniform1f(U.dark, dark ? 1 : 0);
        if (dark) {
          gl.uniform3f(U.c2, 0.34, 0.92, 0.98);
          gl.uniform3f(U.c3, 1, 1, 1);
        } else {
          gl.uniform3f(U.c2, 0, 0.55, 0.64);
          gl.uniform3f(U.c3, 20 / 255, 28 / 255, 36 / 255);
        }
        if (position < 0.4) {
          gl.uniform1i(U.ribbon, 1);
          gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 1026, 43);
          gl.uniform1i(U.ribbon, 0);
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
      draw(travel.get(), now, dt);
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
      const steer = 1 - Math.exp(-28 * dt);
      const drift = 1 - Math.exp(-4 * dt);
      mx += (pointerX - mx) * steer;
      my += (pointerY - my) * steer;
      tailX += (mx - tailX) * drift;
      tailY += (my - tailY) * drift;
      px += (tx - px) * drift;
      py += (ty - py) * drift;
      focus += ((hovered || focused ? 1 : 0) - focus) * (1 - Math.exp(-9 * dt));
      render(dt);
      // Reading a day freezes the skyline. Wait for another pick, theme,
      // resize or return trip instead of submitting the identical frame.
      if (travel.get() === 1 && (!skyline || skyline.isReading())) {
        running = false;
        return;
      }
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
    stage.addEventListener("pointerdown", onImpact, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    const onTravel = (position: number) => {
      if (position > 0) introDone = true;
      if (reduceMotion.matches && width && height) render();
      else if (!running) start();
    };
    const unsubscribe = travel.subscribe(onTravel);
    onTravel(travel.get());
    resize();
    start();

    return () => {
      stop();
      unsubscribe();
      controller.abort();
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", onMotion);
      window.removeEventListener("pointermove", onPointer);
      stage.removeEventListener("pointerdown", onImpact);
      document.documentElement.removeEventListener("pointerleave", onLeave);

      skyline?.dispose();
      gl.deleteBuffer(randBuf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [lost, travel, calendar, onFallback]);

  return (
    <>
      <canvas hidden ref={staticRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <canvas
        data-orbit=""
        ref={glRef}
        aria-hidden
        className="absolute inset-0 h-full w-full"
      />
    </>
  );
}
