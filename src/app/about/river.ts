// Draw at a fixed pixel grid. Each pass is deterministic so the same trees,
// windows and river stones are present when the light changes.
export const width = 432;
export const height = 282;
type Color = string | CanvasGradient;
type Point = [number, number];

function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function drawRiver(ctx: CanvasRenderingContext2D, night: boolean) {
  const rand = random(13);
  const pick = (day: string, dark: string) => (night ? dark : day);
  const ink = pick("#252039", "#090f23");
  const deep = pick("#352942", "#101937");
  const shade = pick("#55405c", "#192650");
  const lavender = pick("#8c6080", "#243964");
  const blush = pick("#dc7d6e", "#356a96");
  const sun = pick("#fff5c7", "#d8fcfa");
  const flare = pick("#ffcb75", "#a3eeee");
  const lit = pick("#ffb252", "#ffcc72");
  const grass = pick("#77524a", "#18344a");
  const straw = pick("#c27c41", "#205275");
  const rect = (x: number, y: number, w: number, h: number, color: Color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const dot = (x: number, y: number, color: Color) => rect(x, y, 1, 1, color);
  const line = (x: number, y: number, X: number, Y: number, color: Color) => {
    const length = Math.max(1, Math.abs(X - x), Math.abs(Y - y));
    for (let i = 0; i <= length; i++)
      dot(x + ((X - x) * i) / length, y + ((Y - y) * i) / length, color);
  };
  const oval = (x: number, y: number, rx: number, ry: number, color: Color) => {
    for (let j = -ry; j <= ry; j++) {
      const dx = Math.round(rx * Math.sqrt(1 - (j * j) / (ry * ry)));
      rect(x - dx, y + j, dx * 2 + 1, 1, color);
    }
  };
  // Scanline fill keeps diagonal roof lines and hills on the pixel grid.
  const polygon = (points: Point[], color: Color) => {
    const ys = points.map((p) => p[1]);
    for (let y = Math.min(...ys); y < Math.max(...ys); y++) {
      const edges: number[] = [];
      points.forEach(([x1, y1], i) => {
        const [x2, y2] = points[(i + 1) % points.length];
        if ((y1 <= y && y2 > y) || (y2 <= y && y1 > y))
          edges.push(Math.round(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1)));
      });
      edges.sort((a, b) => a - b);
      for (let i = 0; i < edges.length; i += 2)
        rect(edges[i], y, edges[i + 1] - edges[i], 1, color);
    }
  };
  const gradient = (y: number, end: number, colors: string[]) => {
    const g = ctx.createLinearGradient(0, y, 0, end);
    colors.forEach((color, i) =>
      g.addColorStop(i / (colors.length - 1), color),
    );
    return g;
  };

  const sky = gradient(
    0,
    163,
    night
      ? ["#060e23", "#102654", "#245690", "#5bb0ba", "#9ec8c0"]
      : ["#303768", "#795b8a", "#d1788d", "#ffa168", "#ffe7a4"],
  );
  rect(0, 0, width, height, sky);
  const sx = 194,
    sy = night ? 61 : 117;
  const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 113);
  halo.addColorStop(0, pick("#ffffabb0", "#60e6ff50"));
  halo.addColorStop(1, "#ffb08400");
  rect(0, 0, width, 180, halo);
  const stars = random(93);
  for (let i = 0; i < 245; i++) {
    const x = stars() * width,
      y = stars() * 105;
    if (!night && y > 27) continue;
    ctx.globalAlpha =
      (1 - y / 117) * (0.28 + stars() * 0.72) * (night ? 1 : 0.5);
    dot(x, y, sun);
    if (i % 17 === 0) {
      rect(x - 1, y, 3, 1, sun);
      rect(x, y - 1, 1, 3, sun);
    }
  }
  ctx.globalAlpha = 1;
  if (night) {
    for (let y = -15; y <= 15; y++)
      for (let x = -15; x <= 15; x++) {
        if (x * x + y * y <= 225 && (x + 5) ** 2 + (y + 5) ** 2 > 216)
          dot(sx + x, sy + y, sun);
      }
  } else oval(sx, sy, 29, 29, sun);
  for (let i = 0; i < 33; i++) {
    const x = rand() * width - 48,
      y = 15 + rand() * 122,
      w = 12 + rand() * 64;
    const tone =
      y < 55 ? pick("#a677a5", "#18325a") : pick("#ea8e85", "#316599");
    ctx.globalAlpha = 0.35 + rand() * 0.38;
    rect(x, y, w, 1, pick("#ffc189", "#5195ba"));
    for (let n = 0; n < 7; n++) {
      const dx = rand() * w;
      rect(x + dx * 0.68, y - 1 - (n % 3), w * 0.34 * rand() + 1, 2, tone);
    }
    rect(x + w * 0.32, y + 2, w * 0.45, 1, pick("#ffcca9", "#5493b1"));
  }
  ctx.globalAlpha = 1;

  const ridge = (base: number, amp: number, phase: number, color: Color) => {
    for (let x = 0; x < width; x++) {
      const y =
        base +
        amp * (Math.sin(x / 58 + phase) + 0.41 * Math.cos(x / 14 + phase)) +
        2 * rand();
      rect(x, y, 1, 187 - y, color);
    }
  };
  ridge(132, 9, -1.8, pick("#d78472", "#356695"));
  ridge(144, 9, 0.9, pick("#a46170", "#274375"));

  // Cincinnati skyline, from the stepped crown of Carew Tower to the tiara.
  const tower = (
    x: number,
    y: number,
    w: number,
    face: string,
    side: string,
    light: string,
  ) => {
    const split = Math.round(w * 0.38);
    rect(x, y, w, 172 - y, side);
    rect(x, y, split, 172 - y, face);
    rect(x, y, 1, 172 - y, light);
    rect(x, y, w, 1, face);
    for (let j = y + 3; j < 170; j += 4)
      for (let i = x + 2; i < x + w - 1; i += 3) {
        const window = rand();
        if (window < 0.28) continue;
        rect(
          i,
          j,
          1,
          2,
          window > (night ? 0.63 : 0.88) ? lit : i < x + split ? blush : shade,
        );
      }
  };
  for (let x = 213; x < 432;) {
    const w = 5 + Math.floor(rand() * 11);
    tower(x, Math.floor(110 + rand() * 39), w, blush, lavender, blush);
    x += w;
  }
  const build = (x: number, y: number, w: number) =>
    tower(x, y, w, lavender, deep, blush);
  for (const [x, y, w] of [
    [238, 118, 12],
    [255, 105, 16],
    [271, 121, 14],
    [288, 87, 22],
    [305, 114, 18],
    [331, 101, 7],
    [363, 83, 18],
    [388, 105, 14],
    [404, 92, 26],
  ])
    build(x, y, w);
  build(290, 78, 18);
  build(293, 72, 12);
  build(296, 68, 7);
  line(299, 58, 299, 68, shade);
  dot(299, 57, lit);
  build(338, 68, 21);
  for (let i = 0; i < 9; i++) {
    const b = 67 - i * 2;
    line(337 + i, b, 359 - i, b + 7, lavender);
    line(338 + i, b, 358 - i, b + 7, pick("#e9a784", "#9de3fb"));
    line(338 + i, b, 338 + i, 68, shade);
  }
  line(337, 68, 346, 47, ink);
  line(346, 47, 359, 68, shade);
  line(346, 47, 346, 68, lavender);
  line(352, 51, 352, 66, lavender);
  dot(346, 47, sun);
  for (let x = 220; x < width;) {
    const w = 6 + Math.floor(rand() * 15);
    tower(x, Math.floor(129 + rand() * 27), w, shade, ink, lavender);
    x += w;
  }
  rect(0, 167, width, 6, deep);
  for (let i = 0; i < 180; i++)
    rect(
      155 + rand() * 295,
      168 + rand() * 2,
      1 + rand() * 3,
      1,
      rand() > 0.63 ? lit : shade,
    );

  // The river uses reflected fragments from the actual skyline.
  const water = gradient(173, 260, [
    pick("#ee9679", "#4486a7"),
    lavender,
    deep,
  ]);
  rect(0, 173, width, 109, water);
  ctx.globalAlpha = 0.65;
  for (let y = 174; y < 253; y++) {
    const offset = Math.floor(Math.sin((y - 173) * 2.3) * rand() * 9);
    ctx.drawImage(
      ctx.canvas,
      0,
      172 - (y - 173),
      width,
      1,
      offset,
      y,
      width,
      1,
    );
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 1700; i++) {
    const x = rand() * width,
      y = 174 + rand() * 94,
      d = (y - 174) / 90;
    ctx.globalAlpha = 0.15 + rand() * 0.55;
    rect(x, y, 1 + rand() * (2 + d * 17), 1, rand() < 0.44 ? water : deep);
  }
  ctx.globalAlpha = 0.9;
  for (let i = 0; i < 135; i++) {
    const y = 176 + rand() * 67;
    rect(
      sx + (rand() - 0.5) * (y - 110) * 0.72,
      y,
      2 + rand() * 10,
      1,
      rand() < 0.52 ? sun : lit,
    );
  }
  ctx.globalAlpha = 1;

  // Roebling bridge, masonry towers, twin arches, suspension and stays.
  for (const x of [250, 386]) {
    rect(x - 3, 186, 19, 4, shade);
    rect(x, 151, 13, 36, deep);
    rect(x - 1, 182, 15, 5, ink);
    rect(x, 130, 4, 35, ink);
    rect(x + 9, 130, 4, 35, ink);
    rect(x - 1, 129, 15, 5, deep);
    rect(x, 126, 4, 4, ink);
    rect(x + 9, 126, 4, 4, ink);
    rect(x - 1, 140, 15, 2, ink);
    rect(x - 1, 153, 15, 3, ink);
    rect(x, 132, 1, 51, lavender);
    rect(x + 9, 133, 1, 20, lavender);
    rect(x + 3, 159, 7, 21, shade);
    rect(x + 5, 157, 3, 3, shade);
    for (let j = 0; j < 3; j++) rect(x + 1 + j * 4, 132, 1, 1, lit);
  }
  for (let x = 174; x < width; x++) {
    const t = (x - 256) / 136;
    const y =
      t < 0
        ? 128 + (256 - x) * 0.46
        : t > 1
          ? 128 + (x - 392) * 0.52
          : 128 + 99 * t * (1 - t);
    dot(x, y, ink);
    dot(x, y + 2, deep);
    if (x % 5 === 0) line(x, Math.round(y) + 2, x, 162, deep);
    if (x % 11 === 0) dot(x, 160, sun);
  }
  rect(170, 161, 262, 4, ink);
  rect(170, 162, 262, 1, lavender);
  rect(170, 165, 262, 1, shade);

  // Pasture and curved planting rows lead the eye toward downtown.
  const tree = (
    x: number,
    y: number,
    size: number,
    base: string,
    leaf: string,
  ) => {
    const r = Math.max(2, Math.round(size * 0.32));
    rect(x - 1, y - size, 2, size, base);
    for (let j = 0; j < 12; j++) {
      const tx = x + (rand() - 0.5) * r * 2.3,
        ty = y - size + rand() * r * 1.7;
      const radius = Math.max(1, Math.floor(r * (0.28 + rand() * 0.52)));
      oval(tx, ty, radius, radius, base);
      rect(tx, ty - radius, radius, 1, leaf);
    }
  };
  for (let x = 0; x < 216; x += 5)
    tree(x, 172, 6 + rand() * 23, shade, lavender);
  const bank = (x: number) =>
    158 + 0.18 * x + 0.00024 * x * x + 6 * Math.sin((x + 40) * 0.031);
  for (let x = 0; x < width; x++) {
    const y = bank(x);
    rect(x, y, 1, height - y, grass);
    rect(x, y, 1, 4, shade);
    if (rand() > 0.8) rect(x, y, 2, 1, straw);
  }
  for (let i = 0; i < 20; i++) {
    const end = -154 + i * 30;
    for (let y = 177; y < 282; y++) {
      const d = (y - 177) / 105;
      const x = 115 + (end - 115) * d + Math.sin(d * Math.PI) * 46;
      if (y < bank(x) + 4) continue;
      rect(x, y, 1 + d * 17, 1, deep);
      rect(x - 2, y, 1 + d * 8, 1, straw);
      if (rand() > 0.56) rect(x + rand() * 4, y, 1 + d * 3, 1, lit);
    }
  }
  for (let i = 0; i < 440; i++) {
    const x = rand() * width,
      y = 163 + rand() * 118;
    if (y >= bank(x))
      rect(x, y, rand() * 4 + 1, 1, rand() < 0.5 ? shade : straw);
  }
  for (let x = 175; x < width; x += 5)
    tree(x, bank(x) + 4, 5 + rand() * 10, deep, grass);
  tree(32, 175, 46, deep, grass);
  tree(48, 173, 31, shade, straw);
  // White silo and a gambrel-roofed barn.
  oval(126, 118, 10, 10, shade);
  rect(116, 119, 21, 57, lavender);
  rect(127, 119, 10, 57, blush);
  rect(134, 119, 3, 57, flare);
  rect(115, 118, 23, 2, ink);
  for (let y = 123; y < 172; y += 6) rect(116, y, 20, 1, shade);
  polygon(
    [
      [56, 147],
      [61, 127],
      [78, 116],
      [111, 116],
      [125, 143],
      [125, 176],
      [56, 176],
    ],
    pick("#93404a", "#182540"),
  );
  polygon(
    [
      [56, 147],
      [62, 127],
      [78, 116],
      [94, 128],
      [100, 146],
      [100, 176],
      [56, 176],
    ],
    pick("#572b45", "#111932"),
  );
  for (let x = 58; x < 123; x += 3) rect(x, 147, 1, 28, x < 98 ? deep : shade);
  polygon(
    [
      [78, 116],
      [111, 116],
      [124, 131],
      [130, 147],
      [99, 147],
      [91, 129],
    ],
    deep,
  );
  polygon(
    [
      [78, 116],
      [111, 116],
      [124, 131],
      [92, 131],
    ],
    shade,
  );
  for (let x = 81; x < 110; x += 5) {
    line(x, 117, x + 13, 130, lavender);
    line(x + 13, 131, x + 18, 145, shade);
  }
  line(54, 147, 61, 127, flare);
  line(61, 127, 78, 115, flare);
  line(78, 115, 94, 127, flare);
  line(94, 127, 101, 147, flare);
  rect(56, 146, 45, 2, blush);
  rect(67, 151, 21, 25, ink);
  rect(73, 132, 9, 9, ink);
  rect(74, 133, 7, 7, lit);
  rect(77, 133, 1, 7, deep);
  rect(74, 136, 7, 1, deep);
  for (let x = 104; x < 125; x += 9) {
    rect(x, 154, 6, 7, ink);
    rect(x + 1, 155, 4, 5, lit);
  }
  line(68, 152, 86, 174, lavender);
  line(68, 174, 86, 152, lavender);
  rect(77, 151, 1, 25, shade);
  rect(58, 175, 67, 2, ink);
  tree(14, 187, 77, ink, grass);
  tree(148, 183, 36, deep, straw);
  tree(169, 190, 21, shade, grass);
  tree(405, 266, 51, ink, shade);

  // Near fence and wildflowers.
  for (let j = 0; j < 2; j++) line(-2, 218 + j * 11, 151, 194 + j * 6, ink);
  for (let x = 0; x < 161; x += 24) {
    const y = 211 - 0.145 * x;
    rect(x, y, 5, 30 - x * 0.07, ink);
    rect(x + 4, y + 1, 1, 28 - x * 0.07, grass);
    rect(x, y, 5, 1, straw);
  }
  for (let x = 0; x < width; x++)
    rect(x, 275 + 18 * Math.sin(x * 0.018 - 1), 1, 40, ink);
  for (let i = 0; i < 1200; i++) {
    const x = rand() * width,
      y = 275 + 18 * Math.sin(x * 0.018 - 1);
    const h = rand() * (9 + Math.abs(x - 180) / 13);
    line(x, y, x + (rand() - 0.5) * h, y - h, rand() < 0.6 ? ink : deep);
    rect(x, y, 1, 40, ink);
    if (rand() > 0.94) rect(x, y - h, 2, 2, rand() < 0.6 ? lit : blush);
  }
  return { ink, flare, sun };
}
