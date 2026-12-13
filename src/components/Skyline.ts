import type { ContributionCalendar } from "@/lib/github-contributions";
import { cellTitle, dayForKey, layoutCells } from "./ContributionGraph";

// One instanced cuboid per calendar day. Particles and faces use the
// same projection throughout the approach, including on the reverse trip.
const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aDay;
uniform vec2 uRes;
uniform vec4 uBounds;
uniform float uDpr, uTravel, uMobile, uPoints, uTime;
out vec2 vUV;
out float vSide, vHeight, vDepth, vLight, vRise;
flat out int vID;

const vec2 corners[6]=vec2[](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
float hash(float n) {return fract(sin(n*17.138)*13741.513);}

void main(){
  int face=gl_VertexID/6;
  vec2 uv=corners[gl_VertexID%6];
  float seed=float(gl_InstanceID*133+gl_VertexID);
  vec3 box;
  if (uPoints>0.) {
    box=vec3(hash(seed),hash(seed+38.),hash(seed+92.));
  } else if(face==0)box=vec3(uv.x,1.,uv.y);
  else if(face<3)box=vec3(uv,float(face-1));
  else box=vec3(float(face-3),uv.y,uv.x);
  vID=gl_InstanceID+1;
  vUV=uv;
  vSide=float(face);
  vHeight=aDay.z;

  float arrive=smoothstep(.295,.91,uTravel);
  float rise=smoothstep(.29+aDay.w*.045,.84+aDay.w*.05,uTravel);
  float yaw=mix(-.26,.295,arrive)+.054*sin(uTime*.32);
  vec2 street=aDay.xy-vec2(26.,3.) + (box.xz-.5)*.84;
  vec2 plan=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*street;
  float perspective=64./(64.-plan.y);
  float scan=1.-smoothstep(.0,.12,abs(rise-aDay.w));
  vLight=scan*(1.-arrive)+.13;
  vRise=rise;
  vDepth=clamp(.55+plan.y*.055,0.,1.);
  float pitch=mix(.014,.010,uMobile)+.002*sin(uTime*.27);
  float altitude=aDay.z*mix(.715,.634,uMobile)+.012;
  vec2 plane=vec2(plan.x*.017,plan.y*pitch - altitude*box.y*rise);
  vec2 city=vec2(.446,.779)+plane*perspective;
  vec2 dest=uBounds.xy+uBounds.zw*city;
  vec2 pixel=mix(uRes*vec2(.5,.53),dest,.09+.91*arrive);
  if(uPoints>0.) {
    // The departing streaks land on real day columns, in calendar order.
    float t=smoothstep(.335+.065*hash(seed+6.),.71+.13*aDay.w,uTravel);
    float lane=floor(hash(seed+13.)*96.)/96.;
    float angle=6.283185*lane+1.52*t+hash(seed+17.)*.08;
    float radius=.34+.32*hash(seed+7.);
    vec2 start=vec2(.5,.545)+vec2(cos(angle),sin(angle))*vec2(1.,.72)*radius;
    pixel=mix(start*uRes,pixel,t);
    pixel.y+=sin(t*3.14159)*uRes.y*.086;
    vRise=smoothstep(.32,.49,uTravel)*(1.-smoothstep(.71,1.,t));
  }
  float depth=-.02*(plan.y+box.y*aDay.z*6.);
  gl_Position=vec4((2.*pixel/uRes-1.)*vec2(1.,-1.),depth,1.);
  gl_PointSize=uDpr*mix(1.3,3.8,hash(seed));
}
`;

const FRAG = `#version 300 es
precision highp float;
uniform float uTravel, uPoints, uDark, uDpr;
uniform vec4 uCaption, uBounds;
uniform int uPicking, uHighlight;
flat in int vID;
uniform vec2 uRes;
in vec2 vUV;
in float vSide, vHeight, vDepth, vLight, vRise;
out vec4 frag;
void main(){
  vec2 pixel=vec2(gl_FragCoord.x/uDpr,uRes.y-gl_FragCoord.y/uDpr);
  vec2 gap=abs(pixel-uCaption.xy-uCaption.zw*.5)-uCaption.zw*.5;
  float clear=smoothstep(5.,35.,max(gap.x,gap.y));
  float edgeY=min(pixel.y-uBounds.y,uBounds.y+uBounds.w-pixel.y);
  float quiet=clear*smoothstep(-4.,9.,edgeY);
  if(uPoints>0.) {
    // Use a soft, round falloff before text appears so no rectangular
    // silhouette shows through the converging filaments.
    vec2 offset=(pixel-uCaption.xy-.5*uCaption.zw)/uCaption.zw;
    quiet=smoothstep(.62,1.15,length(offset))*smoothstep(0.,uBounds.w*.25,edgeY);
  }
  float gate=vRise*mix(1.,quiet,smoothstep(.51,.63,uTravel));
  if(gate<.001)discard;
  if(uPicking==1) {
    frag=vec4(float(vID%256)/255.,float(vID/256)/255.,0.,1.);
    return;
  }
  vec3 base=mix(vec3(.81,.91,.925),vec3(.012,.047,.079),uDark);
  vec3 ink=mix(vec3(.01,.37,.44),vec3(.19,.86,.95),uDark);
  vec3 peak=mix(vec3(.00,.18,.26),vec3(.9,1.,1.),uDark);
  if(uPoints>0.) {
    float dotAlpha=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
    frag=vec4(mix(ink,peak,.45),gate*dotAlpha*.91);
    return;
  }
  float roof=1.-step(.5,vSide);
  vec2 edge=min(vUV,1.-vUV)/max(fwidth(vUV),vec2(.0001));
  float line=1.-smoothstep(.0,1.25*uDpr,min(edge.x,edge.y));
  // Keep the panes distinct even on small projected faces.
  float levels=max(1.,floor(vHeight*43.));
  vec2 lattice=vUV*vec2(3.,mix(levels,3.,roof));
  vec2 room = floor(lattice);
  float occupancy = fract(sin(dot(room,vec2(43.21,26.13)) + float(vID)*.25)*1316.8);
  float dots=1.-smoothstep(.08,.36,length(fract(lattice)-.5));
  float side=mix(.32,.11,step(2.5,vSide));
  float glow=mix(side*(.17+.83*vUV.y),.41+.49*vHeight,roof);
  glow+=dots*mix(.15,.61,occupancy)+line*.17+vLight*.34;
  vec3 low = mix(vec3(.14,.32,.72),vec3(.22,.42,1.),uDark);
  ink=mix(low,ink,smoothstep(.0,.84,vHeight*.67 + vUV.y*.42 + roof*.25));
  glow*=.48+.49*vDepth+.14*vHeight;
  vec3 color=mix(base,ink,min(1.,glow));
  color=mix(color,peak,clamp((.40+vLight*.54)*roof*line+.24*dots*vUV.y,0.,1.));
  color+=uDark*roof*vHeight*vec3(.18,.19,.19);
  color=mix(color,vec3(1.,.84,.64),uDark*dots*step(.955,occupancy)*(1.-roof)*.78);
  if(vID==uHighlight) {
    vec3 highlight=mix(vec3(.68,.24,.06),vec3(1.,.77,.41),uDark);
    color=mix(color,highlight,.74);
  }
  frag=vec4(color,gate);
}`;

export function createSkyline(
  gl: WebGL2RenderingContext,
  calendar: ContributionCalendar,
  terrain: HTMLElement,
  invalidate: () => void,
  compile: (
    gl: WebGL2RenderingContext,
    type: number,
    src: string,
  ) => WebGLShader | null,
) {
  const cells = layoutCells(calendar.days, 53);
  if (!cells.length) return;
  const peak = Math.max(1, ...cells.map((c) => c.count));
  const busiest = cells.findIndex(cell => cell.count === peak);
  const peakLabel = terrain.nextElementSibling?.querySelector<HTMLElement>("[data-peak]");
  if (peakLabel && busiest >= 0) {
    const day = new Date(cells[busiest].date + "T00:00:00Z");
    peakLabel.textContent = day.toLocaleDateString("en-US", {
      month: "short", day: "numeric", timeZone: "UTC",
    }) + " peak";
  }
  // Square-root height keeps low-volume days legible beside outliers.
  const days = new Float32Array(
    cells.flatMap((cell, i) => [
      cell.x,
      cell.y,
      Math.sqrt(cell.count / peak),
      i / Math.max(1, cells.length - 1),
    ]),
  );
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  const vao = gl.createVertexArray();
  const buffer = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, days, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(0, 1);
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const res = uniform("uRes"),
    travel = uniform("uTravel"),
    dark = uniform("uDark"),
    dpr = uniform("uDpr"),
    mobile = uniform("uMobile"),
    time = uniform("uTime"),
    bounds = uniform("uBounds"),
    caption = uniform("uCaption"),
    points = uniform("uPoints"),
    picking = uniform("uPicking"),
    highlight = uniform("uHighlight");
  const tip = terrain.querySelector<HTMLElement>("[data-tipbox]")!;
  const controller = new AbortController();
  const options = { signal: controller.signal };
  const color = new Uint8Array(4);
  const rect = new Float32Array(4);
  const label = new Float32Array(4);
  const restingDay = busiest < 0 ? cells.length - 1 : busiest;
  let selected = -1;
  let pending: { x: number; y: number; touch: boolean } | null = null;
  let touchPixels = new Uint8Array(0);
  let orbit = 0;
  const setDay = (index: number, x = rect[2] * 0.5, y = rect[3] * 0.55) => {
    selected = index;
    const day = cells[index];
    tip.hidden = !day;
    terrain.toggleAttribute("data-active", !!day);
    const message = cellTitle(day ?? cells[restingDay]);
    terrain.setAttribute("aria-valuenow", String((day ? index : restingDay) + 1));
    terrain.setAttribute("aria-valuetext", message);
    if (!day) return;
    tip.textContent = message;
    tip.style.setProperty("--x", x + "px");
    tip.style.top = y + "px";
  };
  const clear = () => {
    pending = null;
    if (selected !== -1) {
      setDay(-1);
      invalidate();
    }
  };
  const requestPick = (event: PointerEvent) => {
    // The tooltip is pointer-transparent, so offset coordinates stay local.
    pending = { x: event.offsetX, y: event.offsetY, touch: event.pointerType !== "mouse" };
    invalidate();
  };
  const last = cells.length - 1;
  terrain.setAttribute("role", "slider");
  terrain.tabIndex = 0;
  terrain.setAttribute("aria-valuemin", "1");
  terrain.setAttribute("aria-valuemax", String(cells.length));
  setDay(-1);
  terrain.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "mouse") requestPick(event);
    },
    options,
  );
  terrain.addEventListener("pointerup", requestPick, options);
  terrain.addEventListener(
    "pointerleave",
    (event) => {
      if (event.pointerType === "mouse") clear();
    },
    options,
  );
  terrain.addEventListener("blur", clear, options);
  terrain.addEventListener(
    "focus",
    () => {
      if (terrain.matches(":focus-visible")) {
        setDay(Number(terrain.getAttribute("aria-valuenow")) - 1);
        invalidate();
      }
    },
    options,
  );
  terrain.addEventListener(
    "keydown",
    (event) => {
      const current = Number(terrain.getAttribute("aria-valuenow")) - 1;
      if (event.key === "Escape") {
        clear();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const next = dayForKey(event.key, current, last);
      if (next === undefined) return;
      event.preventDefault();
      setDay(next);
      invalidate();
    },
    options,
  );
  window.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target !== terrain) clear();
    },
    options,
  );
  window.addEventListener("scroll", clear, { ...options, passive: true });
  return {
    isReading: () => selected !== -1,
    measure() {
      rect.set([
        terrain.offsetLeft,
        terrain.offsetTop,
        terrain.offsetWidth,
        terrain.offsetHeight,
      ]);
      const link = terrain.nextElementSibling as HTMLElement;
      label.set([
        link.offsetLeft,
        link.offsetTop,
        link.offsetWidth,
        link.offsetHeight,
      ]);
    },
    draw(
      position: number,
      w: number,
      h: number,
      ratio: number,
      night: boolean,
      phone: boolean,
      dt: number,
      still: boolean,
    ) {
      if (still) orbit = 0;
      else if (selected === -1) orbit += dt;
      gl.bindVertexArray(vao);
      gl.useProgram(program);
      gl.uniform2f(res, w, h);
      gl.uniform1f(travel, position);
      gl.uniform1f(dpr, ratio);
      gl.uniform1f(time, orbit);
      gl.uniform1f(dark, Number(night));
      gl.uniform1f(mobile, Number(phone));
      gl.uniform4fv(bounds, rect);
      gl.uniform4fv(caption, label);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA,
      );
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1f(points, 0);
      // Resolve the actual frontmost tower, even when roofs overlap. Only
      // sample a wider area when a touch misses the first pixel.
      if (pending && position > 0.83) {
        const { x, y, touch } = pending;
        pending = null;
        const sx = Math.floor((x + rect[0]) * ratio);
        const sy =
          gl.drawingBufferHeight - 1 - Math.floor((y + rect[1]) * ratio);
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(sx, sy, 1, 1);
        gl.disable(gl.BLEND);
        gl.disable(gl.DITHER);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform1i(picking, 1);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, cells.length);
        gl.readPixels(sx, sy, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, color);
        let picked = color[0] + color[1] * 256 - 1;
        if (touch && picked < 0) {
          // Fingers often land in the narrow streets between towers. Pick the
          // nearest rendered face within 14 CSS pixels, never an invented day.
          // Keep mouse hover pixel-exact and do this extra draw only on a tap.
          const radius = Math.ceil(14 * ratio);
          const left = Math.max(0, sx - radius);
          const bottom = Math.max(0, sy - radius);
          const width = Math.min(gl.drawingBufferWidth, sx + radius + 1) - left;
          const height = Math.min(gl.drawingBufferHeight, sy + radius + 1) - bottom;
          if (touchPixels.length < width * height * 4) {
            touchPixels = new Uint8Array(width * height * 4);
          }
          gl.scissor(left, bottom, width, height);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, cells.length);
          gl.readPixels(left, bottom, width, height, gl.RGBA, gl.UNSIGNED_BYTE, touchPixels);
          let nearest = radius * radius + 1;
          for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
              const offset = (row * width + col) * 4;
              const id = touchPixels[offset] + touchPixels[offset + 1] * 256 - 1;
              const distance = (left + col - sx) ** 2 + (bottom + row - sy) ** 2;
              if (id >= 0 && id < cells.length && distance < nearest) {
                picked = id;
                nearest = distance;
              }
            }
          }
        }
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.DITHER);
        gl.enable(gl.BLEND);
        gl.disable(gl.SCISSOR_TEST);
        setDay(picked, x, y);
      }
      gl.uniform1i(picking, 0);
      gl.uniform1i(highlight, (selected === -1 ? busiest : selected) + 1);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (position > 0.29)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, cells.length);
      gl.disable(gl.DEPTH_TEST);
      if (position < 0.89) {
        gl.uniform1f(points, 1);
        gl.drawArraysInstanced(gl.POINTS, 0, phone ? 28 : 68, cells.length);
      }
    },
    dispose() {
      controller.abort();
      // Removing tabindex blurs the renderer before the SVG calendar mounts.
      if (terrain === document.activeElement && gl.isContextLost()) {
        terrain.dataset.focusDay = terrain.getAttribute("aria-valuenow") ?? "";
      }
      terrain.setAttribute("role", "group");
      for (const name of [
        "tabindex",
        "aria-valuenow",
        "aria-valuemin",
        "aria-valuemax",
        "aria-valuetext",
        "data-active",
      ])
        terrain.removeAttribute(name);
      tip.hidden = true;
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
