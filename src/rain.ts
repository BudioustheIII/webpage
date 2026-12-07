interface Layer {
  share: number;
  speed: number;
  len: number;
  width: number;
  alpha: number;
}

interface Drop {
  x: number;
  y: number;
  speed: number;
  len: number;
}

const WIND_BASE = 0.32;
const WIND_GUST = 0.12;
const WIND_MAX = WIND_BASE + WIND_GUST;
const DENSITY = 1 / 7000;

const LAYERS: Layer[] = [
  { share: 0.5, speed: 420, len: 18, width: 0.6, alpha: 0.1 },
  { share: 0.33, speed: 680, len: 32, width: 0.9, alpha: 0.16 },
  { share: 0.17, speed: 1050, len: 54, width: 1.2, alpha: 0.24 },
];

const windAt = (t: number) =>
  WIND_BASE + WIND_GUST * (0.6 * Math.sin(t * 0.35) + 0.3 * Math.sin(t * 0.9 + 1.3) + 0.1 * Math.sin(t * 2.1 + 0.4));

export function initRain(): void {
  const canvas = document.querySelector<HTMLCanvasElement>("[data-rain]");
  const ctx = canvas?.getContext("2d");
  if (!canvas || !ctx) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0;
  let h = 0;
  let layers: Drop[][] = [];
  let frame = 0;
  let last = 0;
  let clock = 0;

  const place = (d: Drop, layer: Layer, anywhere: boolean) => {
    const jitter = 0.85 + Math.random() * 0.3;
    d.speed = layer.speed * jitter;
    d.len = layer.len * jitter;
    const drift = h * Math.tan(WIND_MAX);
    d.x = Math.random() * (w + drift) - drift;
    d.y = anywhere ? Math.random() * (h + d.len) : -d.len - Math.random() * h * 0.2;
  };

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = "round";

    const total = Math.max(40, Math.min(320, Math.round(w * h * DENSITY)));
    layers = LAYERS.map((layer) =>
      Array.from({ length: Math.round(total * layer.share) }, () => {
        const d: Drop = { x: 0, y: 0, speed: 0, len: 0 };
        place(d, layer, true);
        return d;
      }),
    );
  };

  const draw = (dt: number) => {
    clock += dt;
    const angle = windAt(clock);
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);

    ctx.clearRect(0, 0, w, h);
    LAYERS.forEach((layer, i) => {
      ctx.beginPath();
      for (const d of layers[i]!) {
        d.x += d.speed * sin * dt;
        d.y += d.speed * cos * dt;
        if (d.y - d.len * cos > h || d.x - d.len * sin > w) place(d, layer, false);
        ctx.moveTo(d.x - d.len * sin, d.y - d.len * cos);
        ctx.lineTo(d.x, d.y);
      }
      ctx.lineWidth = layer.width;
      ctx.strokeStyle = `rgb(255 255 255 / ${layer.alpha})`;
      ctx.stroke();
    });
  };

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    draw(dt);
    frame = requestAnimationFrame(tick);
  };

  const start = () => {
    cancelAnimationFrame(frame);
    if (reducedMotion.matches) {
      draw(0);
      return;
    }
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  resize();
  start();

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      if (reducedMotion.matches) draw(0);
    }, 120);
  });
  reducedMotion.addEventListener("change", start);
}
