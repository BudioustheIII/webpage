import type { Card, Chapter, Content, Language, Status, Tech, Tool } from "../content.config.ts";
import type { Site } from "../site.config.ts";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (value: string): string => value.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);

const pad = (n: number) => String(n).padStart(2, "0");

const svg = (body: string, size = 16, extra = "") =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;

const stroke = `fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;

export const icons = {
  github: svg(
    `<path fill="currentColor" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.26-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.39.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>`,
  ),
  code: svg(`<path ${stroke} d="m8 7-5 5 5 5M16 7l5 5-5 5"/>`),
  arrowDown: svg(`<path ${stroke} d="M12 5v14m-6-6 6 6 6-6"/>`),
  arrowRight: svg(`<path ${stroke} d="M5 12h14m-6-6 6 6-6 6"/>`),
  arrowUp: svg(`<path ${stroke} d="M12 19V5m-6 6 6-6 6 6"/>`),
  loop: svg(`<path ${stroke} d="M3 12a9 9 0 0 1 15.5-6.2L21 8m0-5v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16m0 5v-5h5"/>`, 14),
};

const STATUS_TEXT: Record<Status, string> = {
  experienced: "Experienced",
  learning: "Learning",
  used: "Used",
  exploring: "Exploring",
  future: "Future interest",
};

const statusBadge = (status: Status, label = STATUS_TEXT[status]) =>
  `<span class="status status--${status}"><span class="status-dot" aria-hidden="true"></span>${esc(label)}</span>`;

const sectionHead = (index: number, eyebrow: string, title: string, lead: string, id: string, extra = "") => `
      <header class="section-head" data-reveal>
        <p class="eyebrow"><span class="eyebrow-num">${pad(index)}</span><span class="eyebrow-line" aria-hidden="true"></span>${esc(eyebrow)}</p>
        <h2 id="${id}-title">${esc(title)}</h2>
        <p class="lead">${esc(lead)}</p>${extra}
      </header>`;

const list = (items: string[], cls = "ticks") =>
  `<ul class="${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

const reveal = (i: number) => `data-reveal style="--d:${(i * 0.06).toFixed(2)}s"`;

export function renderNav(site: Site, hasAvatar: boolean): string {
  const mark = hasAvatar
    ? `<img src="/avatar.png" alt="" width="28" height="28" decoding="async" />`
    : esc(site.name.charAt(0).toUpperCase());
  return `
<a class="skip" href="#experience">Skip to content</a>
<header class="nav" data-nav>
  <div class="nav-inner">
    <a class="nav-brand" href="#top" aria-label="${esc(site.name)} - back to top"><span class="nav-mark${hasAvatar ? " nav-mark--avatar" : ""}" aria-hidden="true">${mark}</span><span>${esc(site.name)}</span></a>
    <nav class="nav-links" aria-label="Sections">
      <ul>
        ${site.nav.map((n) => `<li><a href="#${esc(n.id)}" data-nav-link>${esc(n.label)}</a></li>`).join("\n        ")}
      </ul>
    </nav>
    <a class="nav-gh" href="${esc(site.github)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in a new tab)">${icons.github}</a>
  </div>
</header>`;
}

export function renderHeroIntro(site: Site, content: Content): string {
  return `
    <div class="hero-intro">
      <p class="hero-text">${esc(content.intro)}</p>
      <div class="hero-actions">
        <a class="btn btn--primary" href="#journey">Read my journey ${icons.arrowRight}</a>
        <a class="btn" href="${esc(site.github)}" target="_blank" rel="noopener noreferrer">${icons.github} GitHub</a>
      </div>
    </div>
    <a class="scroll-cue" href="#experience" aria-label="Scroll to experience">${icons.arrowDown}</a>`;
}

const languageCard = (lang: Language, i: number) => `
        <article class="lang-card" style="--lang:${esc(lang.color)}" ${reveal(i)}>
          <header class="lang-head">
            <h3><span class="lang-dot" aria-hidden="true"></span>${esc(lang.name)}</h3>
            ${statusBadge(lang.status, lang.statusLabel)}
          </header>
          <p class="lang-summary">${esc(lang.summary)}</p>
          ${list(lang.points)}
          ${lang.note ? `<p class="lang-note">${esc(lang.note)}</p>` : ""}
        </article>`;

const techCard = (tech: Tech, i: number) => `
          <li class="tech-card" style="--lang:${esc(tech.color)}" ${reveal(i)}>
            <div class="tech-head">
              <h4><span class="lang-dot" aria-hidden="true"></span>${esc(tech.name)}</h4>
              ${statusBadge(tech.status)}
            </div>
            <p>${esc(tech.description)}</p>
          </li>`;

const toolItem = (tool: Tool) =>
  `<li class="tool"><span class="tool-name">${esc(tool.name)}</span><span class="tool-desc">${esc(tool.description)}</span></li>`;

function renderExperience(c: Content["experience"]): string {
  const legend = `
        <dl class="legend" aria-label="What the status badges mean">
          <div><dt>${statusBadge("experienced")}</dt><dd>Sustained, hands-on experience</dd></div>
          <div><dt>${statusBadge("learning")}</dt><dd>Actively learning and building with it</dd></div>
          <div><dt>${statusBadge("used")}</dt><dd>Have written real code with it</dd></div>
          <div><dt>${statusBadge("exploring")}</dt><dd>Still getting familiar with it</dd></div>
        </dl>`;

  return `
  <section class="section" id="experience" aria-labelledby="experience-title">
    <div class="container">
      ${sectionHead(1, "Experience", c.title, c.lead, "experience")}
      <div class="lang-grid">${c.primary.map(languageCard).join("")}
      </div>

      <div class="sub">
        <h3 class="sub-title" data-reveal>Other technologies</h3>
        ${legend}
        <ul class="tech-grid">${c.others.map(techCard).join("")}
        </ul>
      </div>

      <div class="sub">
        <h3 class="sub-title" data-reveal>Tools &amp; environments</h3>
        <ul class="tools" data-reveal>${c.tools.map(toolItem).join("")}</ul>
      </div>
    </div>
  </section>`;
}

function renderNow(c: Content["now"]): string {
  const stack = (items: string[]) =>
    items.map((i) => `<li>${esc(i)}</li>`).join(`<li class="dot-sep" aria-hidden="true">·</li>`);

  const updated = `<p class="updated"><span class="live-dot" aria-hidden="true"></span>Last updated ${esc(c.updated)}</p>`;

  return `
  <section class="section" id="now" aria-labelledby="now-title">
    <div class="container">
      ${sectionHead(2, "Now", c.title, c.lead, "now", updated)}
      <div class="focus" data-reveal>
        <div class="focus-panel focus-panel--current">
          <p class="focus-label"><span class="live-dot" aria-hidden="true"></span>${esc(c.current.label)}</p>
          <ul class="focus-stack">${stack(c.current.items)}</ul>
        </div>
        <div class="focus-arrow" aria-hidden="true">${icons.arrowUp}</div>
        <div class="focus-panel focus-panel--previous">
          <p class="focus-label">${esc(c.previous.label)}</p>
          <ul class="focus-stack">${stack(c.previous.items)}</ul>
        </div>
      </div>

      <div class="now-grid">
        <div class="now-col" data-reveal>
          <h3 class="sub-title">Right now I'm</h3>
          ${list(c.points, "ticks ticks--lg")}
        </div>
        <div class="now-col" ${reveal(1)}>
          <aside class="callout">
            <p class="callout-label">About Luau</p>
            <p>${esc(c.note)}</p>
          </aside>
          <h3 class="sub-title">Concepts on my desk</h3>
          <ul class="pills">${c.concepts.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </div>
      </div>
    </div>
  </section>`;
}

const chapter = (ch: Chapter, i: number) => `
        <li class="chapter${ch.current ? " chapter--current" : ""}" data-reveal>
          <div class="chapter-marker" aria-hidden="true">${pad(i + 1)}</div>
          <article class="chapter-card">
            <span class="chapter-bg" aria-hidden="true">${pad(i + 1)}</span>
            <p class="chapter-meta">Chapter ${pad(i + 1)}<span aria-hidden="true"> - </span><span class="chapter-tag">${esc(ch.tag)}</span></p>
            <h3>${esc(ch.title)}</h3>
            ${ch.body.map((p) => `<p class="chapter-body">${esc(p)}</p>`).join("")}
            <div class="chapter-focus">
              <p class="chapter-focus-label">${ch.current ? "Building my understanding of" : "Focus"}</p>
              <ul class="pills">${ch.focus.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
            </div>
          </article>
        </li>`;

function renderJourney(c: Content["journey"]): string {
  return `
  <section class="section" id="journey" aria-labelledby="journey-title">
    <div class="container">
      ${sectionHead(3, "Journey", c.title, c.lead, "journey")}
      <div class="timeline" data-timeline>
        <div class="timeline-track" aria-hidden="true"><span class="timeline-fill"></span></div>
        <ol class="chapters">${c.chapters.map(chapter).join("")}
        </ol>
      </div>
      <p class="journey-closing" data-reveal>${esc(c.closing)}</p>
    </div>
  </section>`;
}

const schematic = `
      <svg class="schematic" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 20H180l6-10 12 20 12-20 12 20 12-20 12 20 6-10H330M330 6v28M342 12v16M342 20H470" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
        <circle cx="470" cy="20" r="3.5" fill="var(--accent)"/>
        <path d="M470 20H600" fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="3 5" vector-effect="non-scaling-stroke"/>
      </svg>`;

const labCard = (card: Card, i: number) => `
          <li class="lab-card" ${reveal(i)}>
            <span class="lab-index" aria-hidden="true">E-${pad(i + 1)}</span>
            <h4>${esc(card.title)}</h4>
            <p>${esc(card.description)}</p>
          </li>`;

const step = (s: Card, i: number, all: Card[]) => `
            <li class="loop-step" ${reveal(i)}>
              <span class="loop-num">${pad(i + 1)}</span>
              <span class="loop-title">${esc(s.title)}</span>
              <span class="loop-desc">${esc(s.description)}</span>
              ${i === all.length - 1 ? `<span class="loop-back">${icons.loop} back to 01</span>` : ""}
            </li>`;

const futureCard = (card: Card, i: number) => `
          <li class="future-card" ${reveal(i)}>
            ${statusBadge("future")}
            <h4>${esc(card.title)}</h4>
            <p>${esc(card.description)}</p>
          </li>`;

function renderElectronics(c: Content["electronics"]): string {
  return `
  <section class="section section--lab" id="electronics" aria-labelledby="electronics-title">
    <div class="lab-grid" aria-hidden="true"></div>
    <div class="container">
      ${sectionHead(4, "Hardware", c.title, c.lead, "electronics")}
      ${schematic}

      <div class="lab-split">
        <div>
          <h3 class="sub-title" data-reveal>What I work with</h3>
          <ul class="lab-cards">${c.experience.map(labCard).join("")}
          </ul>
        </div>
        <figure class="field-note" data-reveal>
          <figcaption class="field-note-label"><span>Field note</span><span aria-hidden="true">// lessons from the bench</span></figcaption>
          <blockquote><p>${esc(c.quote)}</p></blockquote>
        </figure>
      </div>

      <div class="sub">
        <h3 class="sub-title" data-reveal>${esc(c.method.title)}</h3>
        <p class="sub-lead" data-reveal>${esc(c.method.body)}</p>
        <ol class="loop" aria-label="My experimentation loop">${c.method.steps.map(step).join("")}
        </ol>
      </div>

      <div class="sub mindset">
        <div data-reveal>
          <h3 class="sub-title">${esc(c.mindset.title)}</h3>
          <p class="sub-lead">${esc(c.mindset.body)}</p>
        </div>
        <div class="then-now" ${reveal(1)}>
          <div class="then-now-item"><p class="then-now-label">${esc(c.mindset.before.label)}</p><p>${esc(c.mindset.before.text)}</p></div>
          <div class="then-now-arrow" aria-hidden="true">${icons.arrowRight}</div>
          <div class="then-now-item then-now-item--now"><p class="then-now-label">${esc(c.mindset.after.label)}</p><p>${esc(c.mindset.after.text)}</p></div>
        </div>
      </div>

      <div class="sub">
        <h3 class="sub-title" data-reveal>${esc(c.future.title)}</h3>
        <p class="sub-lead" data-reveal>${esc(c.future.lead)}</p>
        <ul class="future-grid">${c.future.items.map(futureCard).join("")}
        </ul>
      </div>
    </div>
  </section>`;
}

function renderApproach(c: Content["approach"]): string {
  return `
  <section class="section" id="approach" aria-labelledby="approach-title">
    <div class="container">
      ${sectionHead(5, "Philosophy", c.title, c.lead, "approach")}
      <ol class="principles">${c.principles
        .map(
          (p, i) => `
        <li class="principle" ${reveal(i)}>
          <span class="principle-num">${pad(i + 1)}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.description)}</p>
        </li>`,
        )
        .join("")}
      </ol>
    </div>
  </section>`;
}

export function renderFooter(site: Site): string {
  return `
<footer class="footer">
  <div class="container footer-inner">
    <div>
      <p class="footer-name">${esc(site.name)}</p>
      <p class="footer-meta">Built with TypeScript and Vite · Hosted on GitHub Pages</p>
    </div>
    <ul class="footer-links">
      <li><a href="${esc(site.github)}" target="_blank" rel="noopener noreferrer">${icons.github} GitHub</a></li>
      <li><a href="${esc(site.source)}" target="_blank" rel="noopener noreferrer">${icons.code} Site source</a></li>
      <li><a href="#top">${icons.arrowUp} Back to top</a></li>
    </ul>
  </div>
</footer>`;
}

export function renderSections(content: Content): string {
  return `
<div class="content" id="content">${renderExperience(content.experience)}${renderNow(content.now)}${renderJourney(content.journey)}${renderElectronics(content.electronics)}${renderApproach(content.approach)}
</div>`;
}
