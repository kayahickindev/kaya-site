// A static projection for devices without WebGL2 and during context loss.
// Drawing on demand keeps thousands of decorative dots out of the DOM.
export function mountStillOrbit(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) return;
  canvas.hidden = false;

  function paint() {
    if (!context) return;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dark = document.documentElement.classList.contains("dark");
    const dpr = Math.min(2, devicePixelRatio, Math.sqrt(4e6 / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    context.setTransform(dpr, 0, 0, dpr, (w * dpr) / 2, (h * dpr) / 2);
    context.globalCompositeOperation = dark ? "lighter" : "source-over";
    const portrait = Math.max(0, Math.min(1, (1.26 - w / h) / 0.5));
    const rx = w * (0.455 + 0.16 * portrait);
    const ry = h * 0.335;
    const colors = dark ? ["#56dff3", "#526fef", "#d7ffff"] : ["#00718a", "#3151bc", "#113873"];
    let seed = 721;
    function rand() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let i = 0; i < 36; i++) {
      const lane = i / 17.5 - 1;
      context.beginPath();
      for (let j = 0; j <= 480; j++) {
        const a = j / 480 * Math.PI * 2;
        const fold = 2 * a + 0.83 * Math.sin(a) + 0.68 * lane;
        const r = 1.01 + 0.033 * Math.sin(3 * a) + lane * (0.058 + 0.095 * Math.sin(fold));
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r + x * (0.43 - 0.24 * portrait) + 0.13 * Math.cos(fold) * lane;
        context.lineTo(x * rx, -y * ry);
        context.fillStyle = colors[j % 17 === 0 ? 2 : Math.cos(a * 2 + lane) > 0 ? 0 : 1];
        for (let k = 0; k < 2; k++) {
          const spread = Math.pow(rand(), 3);
          const size = 0.65 + rand() * 1.25;
          context.globalAlpha = (1 - spread) * (0.15 + rand() * 0.53);
          context.fillRect(
            x * rx + (rand() - 0.5) * (rx * spread * 0.5 + 6),
            -y * ry + (rand() - 0.5) * (ry * spread * 0.5 + 6),
            size, size,
          );
        }
      }
      context.strokeStyle = colors[i % 2];
      context.lineWidth = i % 7 ? 0.95 : 14;
      context.globalAlpha = i % 7 ? 0.15 : 0.052;
      context.stroke();
    }
  }

  const resize = new ResizeObserver(paint);
  const theme = new MutationObserver(paint);
  resize.observe(canvas);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => {
    theme.disconnect();
    resize.disconnect();
    canvas.hidden = true;
    canvas.width = canvas.height = 0;
  };
}
