// Falling snow: soft distant flakes, fluffy aggregate flakes, a few close-up
// six-armed ice crystals that spin and tumble, and large out-of-focus flakes
// drifting past the "lens". Every flake is drawn from a pre-rendered sprite.

type Kind = "soft" | "clump" | "crystal" | "bokeh";

interface Band {
  kind: Kind;
  share: number;
  size: [number, number];
  speed: [number, number];
  alpha: [number, number];
  sway: [number, number];
}

interface Flake {
  band: Band;
  sprite: HTMLCanvasElement;
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
  sway: number;
  swayFreq: number;
  phase: number;
  rot: number;
  spin: number;
  tumble: number;
}

const BANDS: Band[] = [
  { kind: "soft", share: 0.44, size: [2.6, 4.6], speed: [18, 34], alpha: [0.4, 0.7], sway: [4, 10] },
  { kind: "clump", share: 0.32, size: [5, 9.5], speed: [30, 52], alpha: [0.7, 0.95], sway: [8, 20] },
  { kind: "crystal", share: 0.16, size: [11, 26], speed: [34, 62], alpha: [0.9, 1], sway: [12, 28] },
  { kind: "bokeh", share: 0.08, size: [18, 40], speed: [70, 110], alpha: [0.1, 0.22], sway: [16, 34] },
];

const DENSITY = 1 / 4200;
const WIND_BASE = 14;
const WIND_GUST = 12;

const between = ([a, b]: [number, number]) => a + Math.random() * (b - a);

const windAt = (t: number) =>
  WIND_BASE + WIND_GUST * (0.6 * Math.sin(t * 0.21) + 0.3 * Math.sin(t * 0.57 + 1.3) + 0.1 * Math.sin(t * 1.7 + 0.4));

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return [c, c.getContext("2d")!] as const;
}

function softSprite(core: number, edge: number): HTMLCanvasElement {
  const S = 64;
  const [c, g] = canvas(S);
  const grad = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grad.addColorStop(0, `rgb(255 255 255 / ${core})`);
  grad.addColorStop(0.35, `rgb(255 255 255 / ${core * 0.85})`);
  grad.addColorStop(0.7, `rgb(240 246 255 / ${edge})`);
  grad.addColorStop(1, "rgb(240 246 255 / 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  return c;
}

// Real snowflakes that reach the ground are mostly clumps of crystals.
function clumpSprite(): HTMLCanvasElement {
  const S = 64;
  const [c, g] = canvas(S);
  const blobs = 4 + Math.floor(Math.random() * 4);
  for (let i = 0; i < blobs; i++) {
    const r = S * (0.12 + Math.random() * 0.14);
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * S * 0.16;
    const x = S / 2 + Math.cos(a) * d;
    const y = S / 2 + Math.sin(a) * d;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgb(255 255 255 / 0.9)");
    grad.addColorStop(0.55, "rgb(250 252 255 / 0.55)");
    grad.addColorStop(1, "rgb(240 246 255 / 0)");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

// Stellar dendrite: six identical arms, each with mirrored side branches.
function crystalSprite(): HTMLCanvasElement {
  const S = 128;
  const [c, g] = canvas(S);
  const R = S * 0.44;
  const main = S * 0.034;

  const count = 2 + Math.floor(Math.random() * 3);
  const branches = Array.from({ length: count }, (_, i) => {
    const t = 0.28 + (i / count) * 0.5 + Math.random() * 0.08;
    return { t, len: R * (0.16 + Math.random() * 0.26) * (1.1 - t * 0.6), twig: Math.random() < 0.5 };
  });
  const tipPlate = Math.random() < 0.4;
  const plate = R * (0.1 + Math.random() * 0.12);

  g.translate(S / 2, S / 2);
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = "#fff";
  g.fillStyle = "rgb(240 248 255 / 0.5)";
  g.shadowColor = "rgb(225 240 255 / 0.95)";
  g.shadowBlur = S * 0.05;

  const hexagon = (r: number, cx = 0, cy = 0) => {
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 + Math.PI / 6;
      g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    g.closePath();
  };

  for (let arm = 0; arm < 6; arm++) {
    g.save();
    g.rotate((arm * Math.PI) / 3);

    g.lineWidth = main;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -R);
    g.stroke();

    g.lineWidth = main * 0.7;
    for (const b of branches) {
      const y = -R * b.t;
      for (const side of [-1, 1]) {
        const ex = side * Math.sin(Math.PI / 3) * b.len;
        const ey = y - Math.cos(Math.PI / 3) * b.len;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(ex, ey);
        if (b.twig) {
          const mx = ex * 0.55;
          const my = y + (ey - y) * 0.55;
          g.moveTo(mx, my);
          g.lineTo(mx + side * b.len * 0.12, my - b.len * 0.3);
        }
        g.stroke();
      }
    }

    if (tipPlate) {
      hexagon(R * 0.07, 0, -R);
      g.fill();
      g.lineWidth = main * 0.5;
      g.stroke();
    }
    g.restore();
  }

  hexagon(plate);
  g.fill();
  g.lineWidth = main * 0.6;
  g.stroke();
  hexagon(plate * 0.5);
  g.stroke();
  return c;
}

export function initSnow(): void {
  const el = document.querySelector<HTMLCanvasElement>("[data-snow]");
  const ctx = el?.getContext("2d");
  if (!el || !ctx) return;

  const sprites: Record<Kind, HTMLCanvasElement[]> = {
    soft: [softSprite(1, 0.35)],
    clump: Array.from({ length: 6 }, clumpSprite),
    crystal: Array.from({ length: 8 }, crystalSprite),
    bokeh: [softSprite(0.7, 0.45)],
  };

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0;
  let h = 0;
  let dpr = 1;
  let flakes: Flake[] = [];
  let frame = 0;
  let last = 0;
  let clock = 0;

  const place = (f: Flake, anywhere: boolean) => {
    const b = f.band;
    const list = sprites[b.kind];
    f.sprite = list[Math.floor(Math.random() * list.length)]!;
    f.size = between(b.size);
    f.speed = between(b.speed);
    f.alpha = between(b.alpha);
    f.sway = between(b.sway);
    f.swayFreq = 0.3 + Math.random() * 0.7;
    f.phase = Math.random() * Math.PI * 2;
    f.rot = Math.random() * Math.PI * 2;
    f.spin = (Math.random() - 0.5) * 1.6;
    f.tumble = 0.4 + Math.random() * 1.2;
    const drift = (h / b.speed[0]) * (WIND_BASE + WIND_GUST) * (f.speed / 60);
    f.x = Math.random() * (w + drift) - drift;
    f.y = anywhere ? Math.random() * h : -f.size - Math.random() * h * 0.1;
  };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = el.clientWidth;
    h = el.clientHeight;
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);

    const total = Math.max(80, Math.min(480, Math.round(w * h * DENSITY)));
    flakes = [];
    for (const band of BANDS) {
      for (let i = 0; i < Math.round(total * band.share); i++) {
        const f = { band } as Flake;
        place(f, true);
        flakes.push(f);
      }
    }
    // Draw far flakes first so near ones pass in front of them.
    flakes.sort((a, b) => a.speed - b.speed);
  };

  const draw = (dt: number) => {
    clock += dt;
    const wind = windAt(clock);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (const f of flakes) {
      const depth = f.speed / 60;
      f.x += wind * depth * dt;
      f.y += f.speed * (1 + 0.18 * Math.sin(clock * f.swayFreq * 1.7 + f.phase)) * dt;
      f.rot += f.spin * dt;
      if (f.y - f.size > h || f.x - f.size > w) place(f, false);

      const x = f.x + Math.sin(clock * f.swayFreq + f.phase) * f.sway;
      const s = f.size;
      ctx.globalAlpha = f.alpha;

      if (f.band.kind === "crystal") {
        // Tumbling: squash one axis as the crystal turns edge-on.
        const flip = 0.3 + 0.7 * Math.abs(Math.cos(clock * f.tumble + f.phase));
        const cos = Math.cos(f.rot);
        const sin = Math.sin(f.rot);
        ctx.setTransform(dpr * cos * flip, dpr * sin * flip, -dpr * sin, dpr * cos, dpr * x, dpr * f.y);
        ctx.drawImage(f.sprite, -s / 2, -s / 2, s, s);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else {
        ctx.drawImage(f.sprite, x - s / 2, f.y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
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
