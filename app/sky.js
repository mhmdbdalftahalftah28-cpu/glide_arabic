// The view in setup. One number, the height, decides everything: at 0 it is
// night at the foot of the mountains, at 1 it is daylight above the clouds.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a = 1) => `rgba(${c.map(Math.round)},${a})`;
const smooth = (from, to, x) => {
  const t = Math.max(0, Math.min(1, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
// Sky at the top, middle and horizon, and the color of the nearest peaks.
const light = [
  ["#0a0703", "#2a1a08", "#7a4f1d", "#080502"],
  ["#241505", "#8a5a1f", "#f0c778", "#120b04"],
  ["#a86f22", "#e0a94b", "#fff1d6", "#5a3a12"],
].map((row) => row.map(hex));
const rows = [
  [292, 150, 0.011, 3],
  [342, 140, 0.0125, 41],
  [396, 128, 0.0105, 87],
  [462, 112, 0.0095, 133],
  [540, 96, 0.008, 211],
].map(([y, tall, rate, seed]) => ({
  y,
  tall,
  heights: Array.from({ length: 241 }, (_, i) => ridge(i * 3 * rate, seed)),
}));
function puff(seed, flat) {
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 200;
  const c = canvas.getContext("2d");
  for (const [color, drop] of [
    ["236,201,148", 14],
    ["255,255,255", 0],
  ])
    for (let i = 0; i < 64; i++) {
      const u = hash(seed + i) + hash(seed + i + 99) - 1;
      const x = 210 + u * 165;
      const r = (16 + hash(seed + i * 3) * 36) * (1 - Math.abs(u) * 0.5);
      const y =
        142 - hash(seed + i * 7) * (flat ? 20 : 74) * (1 - Math.abs(u)) + drop;
      const g = c.createRadialGradient(x, y - r * 0.25, 0, x, y, r);
      g.addColorStop(0, `rgba(${color},.5)`);
      g.addColorStop(1, `rgba(${color},0)`);
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  return canvas;
}
class Sky {
  constructor(canvas) {
    this.canvas = canvas;
    this.height = this.target = 0;
    this.still = matchMedia("(prefers-reduced-motion: reduce)");
    this.clouds = [puff(5), puff(23), puff(61), puff(90, true)];
    this.photo = new Image();
    this.photo.onload = () => this.run();
    this.photo.src = "../assets/glide-sky.jpg";
    this.last = 0;
    document.addEventListener("visibilitychange", () => this.run());
  }
  climb(to) {
    this.from = this.height;
    this.target = to;
    this.began = performance.now();
    this.run();
  }
  run() {
    if (this.frame || document.hidden) return;
    const step = (time) => {
      this.frame = null;
      if (document.hidden) return;
      // 30 frames a second is enough for mist and stars.
      if (time - this.last > 30) {
        this.last = time;
        const t = this.still.matches
          ? 1
          : Math.min(1, (time - (this.began ?? 0)) / 1400);
        const ease = 1 - (1 - t) ** 3;
        this.height =
          (this.from ?? 0) + (this.target - (this.from ?? 0)) * ease;
        this.draw(this.still.matches ? 52000 : time);
        if (this.still.matches) return;
      }
      this.frame = requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }
  draw(time) {
    const { canvas, height: up } = this;
    const ratio = Math.min(2, devicePixelRatio) || 1;
    const width = Math.round(720 * ratio);
    if (canvas.width !== width) {
      canvas.width = width;
      canvas.height = Math.round(596 * ratio);
    }
    const c = canvas.getContext("2d");
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const photo = this.photo;
    if (photo && photo.complete && photo.naturalWidth) {
      const scale = Math.max(
        720 / photo.naturalWidth,
        596 / photo.naturalHeight,
      );
      const w = photo.naturalWidth * scale;
      const h = photo.naturalHeight * scale;
      c.drawImage(photo, (720 - w) / 2, (596 - h) / 2, w, h);
    } else {
      c.fillStyle = "#1a1208";
      c.fillRect(0, 0, 720, 596);
    }
    // Keep the moon bright at the top and the sand calm at the bottom.
    let g = c.createLinearGradient(0, 0, 0, 210);
    g.addColorStop(0, "rgba(10,6,2,0.34)");
    g.addColorStop(1, "rgba(10,6,2,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 720, 210);
    // The Arabic text sits over the pyramid: darken the lower half for it.
    g = c.createLinearGradient(0, 200, 0, 596);
    g.addColorStop(0, "rgba(10,6,2,0)");
    g.addColorStop(0.55, "rgba(10,6,2,0.52)");
    g.addColorStop(1, "rgba(10,6,2,0.9)");
    c.fillStyle = g;
    c.fillRect(0, 200, 720, 396);
  }
}
