// Seasonal decorations, rendered to static SVG at build time. Styles live in christmas.css.
// A seeded RNG keeps every build identical while still giving hand-hung irregularity.

const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const n = (v: number) => +v.toFixed(2);

/* ------------------------------------------------------------------ */
/* String lights: C9 bulbs on a twisted wire, sagging between clips   */
/* ------------------------------------------------------------------ */

const BULB_COLORS = {
  red: { core: "#fff1e4", hot: "#ff7a68", body: "#e3141f", edge: "#6e050b", glow: "#ff3a2e" },
  orange: { core: "#fff6e2", hot: "#ffc46a", body: "#f07a10", edge: "#6f3204", glow: "#ff9520" },
  green: { core: "#f1fff1", hot: "#86f2a2", body: "#11a347", edge: "#053f1a", glow: "#2fe06c" },
  blue: { core: "#eef5ff", hot: "#8cbcff", body: "#1d58e0", edge: "#081f66", glow: "#4a8cff" },
  yellow: { core: "#fffdf2", hot: "#fff19a", body: "#f2bf12", edge: "#6e5204", glow: "#ffd93a" },
};
type BulbColor = keyof typeof BULB_COLORS;
const ORDER: BulbColor[] = ["red", "orange", "green", "blue", "yellow"];

const GLASS = "M-4.1 0C-6.7 2.3-6.5 8.6-4.5 13.3C-3.1 16.7-1.3 19 0 19S3.1 16.7 4.5 13.3C6.5 8.6 6.7 2.3 4.1 0Z";

const lightDefs = () =>
  Object.entries(BULB_COLORS)
    .map(
      ([name, c]) => `
    <radialGradient id="L-${name}" cx="46%" cy="40%" r="68%">
      <stop offset="0" stop-color="${c.core}"/>
      <stop offset=".2" stop-color="${c.hot}"/>
      <stop offset=".6" stop-color="${c.body}"/>
      <stop offset="1" stop-color="${c.edge}"/>
    </radialGradient>
    <radialGradient id="G-${name}">
      <stop offset="0" stop-color="${c.glow}" stop-opacity=".5"/>
      <stop offset=".3" stop-color="${c.glow}" stop-opacity=".2"/>
      <stop offset=".65" stop-color="${c.glow}" stop-opacity=".05"/>
      <stop offset="1" stop-color="${c.glow}" stop-opacity="0"/>
    </radialGradient>`,
    )
    .join("");

function bulb(x: number, y: number, angle: number, color: BulbColor, i: number, r: () => number): string {
  const c = BULB_COLORS[color];
  const blink = i % 11 === 7;
  const style = `--d:${n(-r() * 6)}s;--t:${n(2.6 + r() * 2.2)}s`;
  return `<g class="b${blink ? " b--blink" : ""}" style="${style}" transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)})">
      <path d="M0 -1.6V1" stroke="#16261a" stroke-width="1.1"/>
      <path d="${GLASS}" transform="translate(0 7.4)" fill="${c.edge}"/>
      <g class="b-lit">
        <circle cy="17" r="26" fill="url(#G-${color})"/>
        <path d="${GLASS}" transform="translate(0 7.4)" fill="url(#L-${color})"/>
        <path d="M-2.1 9.6C-3.4 13.6-3 18.6-1.1 23.4M1.6 9.4C2.7 13.4 2.6 18.2 1.1 23" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width=".7"/>
        <ellipse cx="-2.4" cy="13.2" rx=".95" ry="2.9" fill="#fff" opacity=".7" transform="rotate(10 -2.4 13.2)"/>
        <ellipse cx="0" cy="12.8" rx="1.2" ry="1.6" fill="${c.core}" opacity=".9"/>
      </g>
      <rect x="-3.5" y="0" width="7" height="8.6" rx="1.2" fill="url(#socket)"/>
      <path d="M-3.5 2.6h7M-3.5 4.6h7M-3.5 6.6h7" stroke="#06110a" stroke-width=".5" opacity=".75"/>
      <path d="M-3.3 8.3h6.6" stroke="#5d8c63" stroke-width=".5" opacity=".6"/>
    </g>`;
}

export function renderLights(): string {
  const r = rng(1225);
  const WIDTH = 3840;
  let x = -r() * 120;
  let wire = "";
  const clips: string[] = [];
  const bulbs: string[] = [];
  let i = 0;

  while (x < WIDTH) {
    const span = 150 + r() * 70;
    const sag = 14 + r() * 13;
    const x0 = x;
    const x1 = x + span;
    const y0 = 5;
    const cy = y0 + sag * 2; // quadratic control point gives a mid-span drop of `sag`
    wire += `${wire ? "" : `M${n(x0)} ${y0}`}Q${n((x0 + x1) / 2)} ${n(cy)} ${n(x1)} ${y0}`;
    clips.push(
      `<g transform="translate(${n(x0)} ${y0})"><path d="M-2.8-5h5.6v5.2c0 1.2-1.2 2-2.8 2s-2.8-.8-2.8-2Z" fill="#1a2c1e"/><path d="M-1.9-4.4v4.8" stroke="#3f6446" stroke-width=".7"/></g>`,
    );

    const count = Math.round(span / 46);
    for (let k = 0; k < count; k++) {
      const t = (k + 0.5 + (r() - 0.5) * 0.3) / count;
      const mt = 1 - t;
      const bx = mt * mt * x0 + 2 * mt * t * ((x0 + x1) / 2) + t * t * x1;
      const by = mt * mt * y0 + 2 * mt * t * cy + t * t * y0;
      const dx = 2 * mt * ((x0 + x1) / 2 - x0) + 2 * t * (x1 - (x0 + x1) / 2);
      const dy = 2 * mt * (cy - y0) + 2 * t * (y0 - cy);
      const tangent = (Math.atan2(dy, dx) * 180) / Math.PI;
      const angle = tangent * 0.7 + (r() - 0.5) * 26;
      bulbs.push(bulb(bx, by, angle, ORDER[i % ORDER.length]!, i, r));
      i++;
    }
    x = x1;
  }

  return `
<div class="lights" aria-hidden="true">
  <svg class="lights-svg" width="${WIDTH}" height="90" viewBox="0 0 ${WIDTH} 90">
    <defs>
      <linearGradient id="socket" x1="0" x2="1">
        <stop offset="0" stop-color="#0c1f11"/>
        <stop offset=".42" stop-color="#3b6a44"/>
        <stop offset=".58" stop-color="#28502f"/>
        <stop offset="1" stop-color="#0a1a0e"/>
      </linearGradient>${lightDefs()}
    </defs>
    <path d="${wire}" fill="none" stroke="#0f1d12" stroke-width="2.6"/>
    <path d="${wire}" fill="none" stroke="#2f4f35" stroke-width="1.1" stroke-dasharray="2.4 3.2"/>
    ${bulbs.join("\n    ")}
    ${clips.join("")}
  </svg>
</div>`;
}

/* ------------------------------------------------------------------ */
/* Glass baubles                                                       */
/* ------------------------------------------------------------------ */

interface BaubleSpec {
  x: string;
  len: number;
  size: number;
  kind: "mirror" | "glitter" | "ribbed" | "drop";
  tone: [light: string, mid: string, dark: string];
  metal: "gold" | "silver";
}

const BAUBLES: BaubleSpec[] = [
  { x: "5%", len: 150, size: 62, kind: "mirror", tone: ["#ff8a80", "#d0101c", "#3a0206"], metal: "gold" },
  { x: "17%", len: 205, size: 54, kind: "glitter", tone: ["#ffe9a8", "#cf9a2c", "#3f2804"], metal: "gold" },
  { x: "84%", len: 120, size: 56, kind: "ribbed", tone: ["#8ff0b0", "#11804a", "#021d0c"], metal: "silver" },
  { x: "94%", len: 175, size: 50, kind: "drop", tone: ["#9cc4ff", "#1f4fc4", "#050f33"], metal: "silver" },
];

const METALS = {
  gold: ["#5a4214", "#f8e7a6", "#c7a043", "#4a360f"],
  silver: ["#4b5057", "#f4f6f8", "#a9b0b8", "#3a3e44"],
};

const ROUND = "M0 10A26 26 0 1 1 0 62A26 26 0 1 1 0 10Z";
const DROP = "M0 10C17 11 24 27 22 40C20 53 9 61 0 76C-9 61-20 53-22 40C-24 27-17 11 0 10Z";

function baubleSvg(b: BaubleSpec, id: string): string {
  const [light, mid, dark] = b.tone;
  const m = METALS[b.metal];
  const shape = b.kind === "drop" ? DROP : ROUND;
  const matte = b.kind === "glitter";

  const extras =
    b.kind === "glitter"
      ? `<g clip-path="url(#${id}-clip)">
          <path d="M-27 31Q0 42 27 31V40Q0 51-27 40Z" fill="${light}" opacity=".35"/>
          <path d="M-27 31Q0 42 27 31V40Q0 51-27 40Z" fill="#fff" filter="url(#${id}-glitter)"/>
          <path d="M-27 31Q0 42 27 31" fill="none" stroke="${light}" stroke-width=".8" opacity=".8"/>
          <path d="M-27 40Q0 51 27 40" fill="none" stroke="${light}" stroke-width=".8" opacity=".8"/>
        </g>`
      : b.kind === "ribbed"
        ? `<g clip-path="url(#${id}-clip)" fill="none" stroke-width="1.4">
          ${[-2, -1, 0, 1, 2]
            .map(
              (k) =>
                `<path d="M0 10Q${k * 15} 36 0 62" stroke="#fff" stroke-opacity=".13"/><path d="M1.6 10Q${k * 15 + 2.6} 36 1.6 62" stroke="#000" stroke-opacity=".18"/>`,
            )
            .join("")}
        </g>`
        : "";

  const tip = b.kind === "drop" ? `<path d="M-1.4 74L0 84L1.4 74Z" fill="url(#${id}-metal)"/>` : "";

  return `<svg viewBox="-32 -16 64 ${b.kind === "drop" ? 104 : 82}" width="${b.size}" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="${id}-base" cx="38%" cy="34%" r="72%">
        <stop offset="0" stop-color="${light}"/>
        <stop offset=".38" stop-color="${mid}"/>
        <stop offset=".82" stop-color="${dark}"/>
        <stop offset="1" stop-color="#000"/>
      </radialGradient>
      <radialGradient id="${id}-rim" cx="62%" cy="70%" r="58%">
        <stop offset=".72" stop-color="${light}" stop-opacity="0"/>
        <stop offset=".95" stop-color="${light}" stop-opacity="${matte ? 0.18 : 0.42}"/>
        <stop offset="1" stop-color="${light}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}-metal" x1="0" x2="1">
        <stop offset="0" stop-color="${m[0]}"/>
        <stop offset=".35" stop-color="${m[1]}"/>
        <stop offset=".6" stop-color="${m[2]}"/>
        <stop offset="1" stop-color="${m[3]}"/>
      </linearGradient>
      <filter id="${id}-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>
      <filter id="${id}-glitter" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="2.4" numOctaves="1" seed="${id.length * 7}" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .85  0 0 0 14 -8.4"/>
        <feComposite in2="SourceGraphic" operator="in"/>
      </filter>
      <clipPath id="${id}-clip"><path d="${shape}"/></clipPath>
    </defs>
    <path d="M0-16C0-12 2.6-11.5 2.6-8.6S0-4.6 0-1.6" fill="none" stroke="#b8bcc2" stroke-width=".75"/>
    <ellipse cx="0" cy="1.6" rx="2.6" ry="2.9" fill="none" stroke="url(#${id}-metal)" stroke-width="1.3"/>
    <path d="${shape}" fill="url(#${id}-base)"/>
    ${extras}
    <path d="${shape}" fill="url(#${id}-rim)"/>
    ${
      matte
        ? `<ellipse cx="-9" cy="22" rx="8" ry="5.5" fill="#fff" opacity=".22" filter="url(#${id}-soft)" transform="rotate(-35 -9 22)"/>`
        : `<path d="M-18 25C-15 16-7 12 1 12.4C-5 15-10 19.6-13.6 27.4Z" fill="#fff" opacity=".5" filter="url(#${id}-soft)"/>
    <ellipse cx="-10.4" cy="21" rx="2.8" ry="1.7" fill="#fff" opacity=".95" transform="rotate(-38 -10.4 21)"/>
    <circle cx="-1" cy="14.6" r="1" fill="#ffb54a" opacity=".85" filter="url(#${id}-soft)"/>
    <circle cx="5" cy="14.2" r=".9" fill="#5fe58c" opacity=".8" filter="url(#${id}-soft)"/>
    <circle cx="10.6" cy="16.4" r=".9" fill="#78aaff" opacity=".8" filter="url(#${id}-soft)"/>`
    }
    <path d="M9 52C14 49 18 44 20 38" fill="none" stroke="${light}" stroke-width="1.4" stroke-linecap="round" opacity=".35" filter="url(#${id}-soft)"/>
    ${tip}
    <path d="M-6.6 4H6.6L7.6 10.6C2.6 12.2-2.6 12.2-7.6 10.6Z" fill="url(#${id}-metal)"/>
    <path d="M-5 4.4V10.8M-3 4.4V11.3M-1 4.4V11.5M1 4.4V11.5M3 4.4V11.3M5 4.4V10.8" stroke="#000" stroke-opacity=".28" stroke-width=".45"/>
    <path d="M-6.6 4H6.6" stroke="${m[1]}" stroke-width=".6"/>
  </svg>`;
}

export const renderBaubles = () => `
<div class="baubles" aria-hidden="true">
  ${BAUBLES.map(
    (b, i) =>
      `<span class="bauble" style="--x:${b.x};--len:${b.len}px;--dur:${n(0.24 * Math.sqrt(b.len))}s;--delay:${n(-i * 1.3)}s">${baubleSvg(b, `bb${i}`)}</span>`,
  ).join("\n  ")}
</div>`;

/* ------------------------------------------------------------------ */
/* Santa hat (velvet + fur)                                            */
/* ------------------------------------------------------------------ */

export const santaHat = `<svg class="santa-hat" viewBox="0 0 100 80" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="hat-velvet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff5a5c"/>
      <stop offset=".35" stop-color="#d4172a"/>
      <stop offset=".72" stop-color="#9b0d1b"/>
      <stop offset="1" stop-color="#55050e"/>
    </linearGradient>
    <linearGradient id="hat-fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".55" stop-color="#eef1f4"/>
      <stop offset="1" stop-color="#b9c2cc"/>
    </linearGradient>
    <radialGradient id="hat-pom" cx="38%" cy="34%" r="70%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset=".6" stop-color="#e9edf1"/>
      <stop offset="1" stop-color="#a9b3bf"/>
    </radialGradient>
    <filter id="hat-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6"/></filter>
    <filter id="hat-nap" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="saturate" values="0" result="g"/>
      <feComponentTransfer in="g" result="t">
        <feFuncR type="linear" slope=".22" intercept=".84"/>
        <feFuncG type="linear" slope=".22" intercept=".84"/>
        <feFuncB type="linear" slope=".22" intercept=".84"/>
      </feComponentTransfer>
      <feBlend in="SourceGraphic" in2="t" mode="multiply" result="m"/>
      <feComposite in="m" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="hat-fluff" x="-15%" y="-25%" width="130%" height="150%">
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="3" result="n"/>
      <feDisplacementMap in="SourceGraphic" in2="n" scale="5.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
      <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="9" result="f"/>
      <feColorMatrix in="f" type="matrix" values="0 0 0 0 .55  0 0 0 0 .6  0 0 0 0 .68  0 0 0 -2.4 1.32" result="clumps"/>
      <feComposite in="clumps" in2="d" operator="in" result="shade"/>
      <feMerge><feMergeNode in="d"/><feMergeNode in="shade"/></feMerge>
    </filter>
    <clipPath id="hat-body-clip"><path d="M15 63C19 35 41 11 69 9.5c13-.6 21.5 8 21.5 22.5-6-8-13.5-10-18.5-5-2 9 2 21.5 6 36.5Z"/></clipPath>
  </defs>
  <g filter="url(#hat-nap)">
    <path fill="url(#hat-velvet)" d="M15 63C19 35 41 11 69 9.5c13-.6 21.5 8 21.5 22.5-6-8-13.5-10-18.5-5-2 9 2 21.5 6 36.5Z"/>
  </g>
  <g clip-path="url(#hat-body-clip)">
    <path d="M54 14c11 2 19 9 18 14-2 9 1 22 6 35H66C63 46 61 28 54 14Z" fill="#2e0207" opacity=".45" filter="url(#hat-blur)"/>
    <path d="M30 56C33 40 42 26 55 18" stroke="#ff9a96" stroke-width="3" fill="none" opacity=".35" filter="url(#hat-blur)"/>
    <path d="M40 60C44 46 49 36 58 26" stroke="#4a020b" stroke-width="2.4" fill="none" opacity=".4" filter="url(#hat-blur)"/>
    <path d="M72 26c5-3 11-1 16 4" stroke="#2e0207" stroke-width="4" fill="none" opacity=".5" filter="url(#hat-blur)"/>
    <rect x="10" y="50" width="80" height="8" fill="#2e0207" opacity=".55" filter="url(#hat-blur)"/>
  </g>
  <g filter="url(#hat-fluff)">
    <path fill="url(#hat-fur)" d="M8 62.5C8 55.5 21 52.6 46 53.4 71 54.2 85 56 85 63.2 85 70.4 72 72.4 46 71.4 21 70.4 8 69.6 8 62.5Z"/>
    <circle cx="91" cy="33" r="8.8" fill="url(#hat-pom)"/>
  </g>
</svg>`;

/* ------------------------------------------------------------------ */
/* Holly sprig                                                         */
/* ------------------------------------------------------------------ */

const LEAF =
  "M0 0C2.6-3.4 4.6-5.4 7-5L8-9.2C9.8-6.4 12-6 14-7L15.2-11.4C17-8.4 19.2-7.4 22-7.4L23.4-10.4C25-7.6 28-5.4 30.4-4.2L35 0L30.4 4.2C28 5.4 25 7.6 23.4 10.4L22 7.4C19.2 7.4 17 8.4 15.2 11.4L14 7C12 6 9.8 6.4 8 9.2L7 5C4.6 5.4 2.6 3.4 0 0Z";

const leaf = (transform: string) => `<g transform="${transform}">
    <path d="${LEAF}" fill="url(#holly-leaf)"/>
    <path d="M3 -1.6C10 -5 20 -6.6 30 -3.4C22 -4.4 12 -3.4 3 -1.6Z" fill="#fff" opacity=".22" filter="url(#holly-soft)"/>
    <path d="M1 0Q17 -.8 33 0" stroke="#a5d66f" stroke-width=".8" fill="none" opacity=".6"/>
    <path d="M8 -.3L11.5 -4.4M15 -.4L18.5 -5M22 -.3L25 -4M8 .3L11.5 4.4M15 .4L18.5 5M22 .3L25 4" stroke="#7fb257" stroke-width=".45" fill="none" opacity=".45"/>
  </g>`;

const berry = (cx: number, cy: number, r: number) => `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#holly-berry)"/>
    <ellipse cx="${n(cx - r * 0.35)}" cy="${n(cy - r * 0.38)}" rx="${n(r * 0.28)}" ry="${n(r * 0.2)}" fill="#fff" opacity=".85" transform="rotate(-30 ${n(cx - r * 0.35)} ${n(cy - r * 0.38)})"/>
    <circle cx="${n(cx + r * 0.3)}" cy="${n(cy + r * 0.32)}" r="${n(r * 0.16)}" fill="#2a0306" opacity=".8"/>
  </g>`;

export const holly = `<svg class="holly" viewBox="-40 -24 80 48" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="holly-leaf" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3f8f3a"/>
      <stop offset=".5" stop-color="#1d5e24"/>
      <stop offset="1" stop-color="#0b3114"/>
    </linearGradient>
    <radialGradient id="holly-berry" cx="36%" cy="32%" r="72%">
      <stop offset="0" stop-color="#ff7b73"/>
      <stop offset=".45" stop-color="#d0101c"/>
      <stop offset="1" stop-color="#5c0309"/>
    </radialGradient>
    <filter id="holly-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation=".8"/></filter>
    <filter id="holly-shadow" x="-30%" y="-40%" width="160%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#000" flood-opacity=".55"/></filter>
  </defs>
  <g filter="url(#holly-shadow)">
    ${leaf("rotate(-158) translate(2 0)")}
    ${leaf("rotate(-18) translate(2 0)")}
    ${leaf("rotate(-88) translate(4 0) scale(.82)")}
    ${berry(-3.4, 1.2, 4.4)}
    ${berry(4, 2.4, 4.1)}
    ${berry(0.6, -4.6, 3.9)}
  </g>
</svg>`;
