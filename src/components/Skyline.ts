import type { ContributionCalendar } from "@/lib/github-contributions";
import { layoutCells } from "./ContributionGraph";

// Each day is an instance. The first pass draws five lit faces with depth
// testing. The second pass releases the roofs into their exact SVG cells.
const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aDay;
uniform vec2 uRes;
uniform float uDpr, uBeat, uMobile, uPoints;
uniform vec3 uGrid[2];
out vec2 vUV;
out float vSide, vHeight, vDepth, vLight, vRise;

const vec2 corners[6]=vec2[](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
float hash(float n) {return fract(sin(n*17.138)*13741.513);}

void main(){
  int face=gl_VertexID/6;
  vec2 uv=corners[gl_VertexID%6];
  float seed=float(gl_InstanceID*133+gl_VertexID);
  vec3 box;
  if (uPoints>0.) {
    box=vec3(hash(seed),1.,hash(seed+92.));
    uv=box.xz;
  } else if(face==0)box=vec3(uv.x,1.,uv.y);
  else if(face<3)box=vec3(uv,float(face-1));
  else box=vec3(float(face-3),uv.y,uv.x);
  vUV=uv;
  vSide=float(face);
  vHeight=aDay.z;

  float glide=smoothstep(2.18,2.96,uBeat);
  float overview=smoothstep(2.67,3.06,uBeat);
  float fold=smoothstep(3.09,3.79,uBeat);
  float rise=smoothstep(2.18,2.55,uBeat);
  float focus=mix(3.,45.,glide);
  focus=mix(focus,26.,overview);
  float yaw=mix(-1.04,.322,glide*glide)*(1.-fold);
  float zoom=mix(mix(2.84,4.3,uMobile),1.,overview);
  float unit=uRes.x*.0149;
  vec2 street=aDay.xy-vec2(focus,3.) + (box.xz-.5)*.84;
  vec2 plan=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*street;
  float perspective=54./(54.-plan.y);
  float wave=smoothstep(-.18,.0,glide-aDay.w);
  float scan=1.-smoothstep(.0,.075,abs(glide-aDay.w));
  vLight=scan*(1.-overview)+wave*.18;
  vRise=rise;
  vDepth=clamp(.55+plan.y*.055,0.,1.);
  float altitude=aDay.z*mix(.422,.319,uMobile)*uRes.y;
  float pitch=mix(.39,.78,fold);
  float ground=plan.y*unit*zoom*pitch;
  float tower=(altitude*(.87+.13*wave)*(1.+.28*(1.-overview))+.005*uRes.y)*box.y*rise;
  vec2 pixel=vec2(plan.x*unit*zoom,ground-tower)*perspective;
  pixel+=vec2(uRes.x*(.5-.056*overview),uRes.y*mix(.74,.797,uMobile));
  // One destination per real day. The two strips stack on phones.
  bool early=aDay.x<26.;
  vec3 grid=uGrid[early?0:1];
  vec2 cell=grid.xy+(aDay.xy-vec2(early?0.:26.,0.)+vec2(5./14.))*grid.z;
  float t=smoothstep(.0,.88,fold-aDay.w*.12);
  pixel=mix(pixel,cell,t);
  if(uPoints>0.) {
    float fly=sin(t*3.14159);
    pixel+=vec2(hash(seed+41.)-.5,-hash(seed+22.))*fly*uRes.y*.112;
    pixel+=vec2(hash(seed+5.)-.5,hash(seed+9.)-.5)*grid.z*.46*t;
  }
  float depth=-.02*(plan.y+box.y*altitude/max(1.,unit)*.3);
  gl_Position=vec4((2.*pixel/uRes-1.)*vec2(1.,-1.),clamp(depth,-.95,.95),1.);
  gl_PointSize=uDpr*mix(1.1,3.,hash(seed));
}`;

const FRAG = `#version 300 es
precision highp float;
uniform float uBeat, uPoints, uDark, uMobile, uDpr;
uniform vec2 uRes;
in vec2 vUV;
in float vSide, vHeight, vDepth, vLight, vRise;
out vec4 frag;
void main(){
  vec2 pixel=vec2(gl_FragCoord.x/uRes.x/uDpr,1.-gl_FragCoord.y/uRes.y/uDpr);
  float cap=mix(mix(.432,.12,smoothstep(.41,.55,pixel.x)),.373,uMobile);
  float clear=smoothstep(cap,cap+.055,pixel.y);
  float gate=vRise*clear*(1.-smoothstep(3.62,3.84,uBeat));
  if(gate<.001)discard;
  vec3 base=mix(vec3(.81,.91,.925),vec3(.012,.047,.079),uDark);
  vec3 ink=mix(vec3(.01,.37,.44),vec3(.19,.86,.95),uDark);
  vec3 peak=mix(vec3(.00,.18,.26),vec3(.9,1.,1.),uDark);
  if(uPoints>0.) {
    float dotAlpha=1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
    frag=vec4(mix(ink,peak,.45),gate*dotAlpha*smoothstep(3.07,3.43,uBeat)*.88);
    return;
  }
  float roof=1.-step(.5,vSide);
  vec2 edge=min(vUV,1.-vUV)/max(fwidth(vUV),vec2(.0001));
  float line=1.-smoothstep(.0,1.25*uDpr,min(edge.x,edge.y));
  float levels=max(1.,floor(vHeight*57.));
  vec2 lattice=vUV*vec2(5.,mix(levels,5.,roof));
  float dots=1.-smoothstep(.08,.36,length(fract(lattice)-.5));
  float side=mix(.32,.11,step(2.5,vSide));
  float glow=mix(side*(.17+.83*vUV.y),.41+.49*vHeight,roof);
  glow+=dots*.38+line*.25+vLight*.34;
  glow*=.48+.49*vDepth+.14*vHeight;
  vec3 color=mix(base,ink,min(1.,glow));
  color=mix(color,peak,clamp((.40+vLight*.54)*roof*line+.24*dots*vUV.y,0.,1.));
  color+=uDark*roof*vHeight*vec3(.18,.19,.19);
  frag=vec4(color,gate*(1.-smoothstep(3.13,3.54,uBeat)));
}`;

export function createSkyline(
  gl: WebGL2RenderingContext,
  calendar: ContributionCalendar,
  compile: (
    gl: WebGL2RenderingContext,
    type: number,
    src: string,
  ) => WebGLShader | null,
) {
  const cells = layoutCells(calendar.days, 53);
  const peak = Math.max(1, ...cells.map((c) => c.count));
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
    beat = uniform("uBeat"),
    dark = uniform("uDark"),
    dpr = uniform("uDpr"),
    mobile = uniform("uMobile"),
    grid = uniform("uGrid[0]"),
    points = uniform("uPoints");
  const targets = new Float32Array(6);
  return {
    measure(grids: NodeListOf<SVGSVGElement>, rect: DOMRect) {
      grids.forEach((svg, i) => {
        const box = svg.getBoundingClientRect();
        const pitch = box.width / (Number(svg.dataset.weeks) - 4 / 14);
        targets.set(
          [box.left - rect.left, (box.top - rect.top) % rect.height, pitch],
          i * 3,
        );
      });
    },
    draw(
      position: number,
      w: number,
      h: number,
      ratio: number,
      night: boolean,
      phone: boolean,
    ) {
      gl.bindVertexArray(vao);
      gl.useProgram(program);
      gl.uniform2f(res, w, h);
      gl.uniform1f(beat, position);
      gl.uniform1f(dpr, ratio);
      gl.uniform1f(dark, Number(night));
      gl.uniform1f(mobile, Number(phone));
      gl.uniform3fv(grid, targets);
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA,
      );
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(points, 0);
      if (position < 3.54)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 30, cells.length);
      gl.disable(gl.DEPTH_TEST);
      if (position > 3.07) {
        gl.uniform1f(points, 1);
        gl.drawArraysInstanced(gl.POINTS, 0, phone ? 28 : 68, cells.length);
      }
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    },
  };
}
