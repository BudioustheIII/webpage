import type { Chapter, Content, Item, Skill } from "../content.config.ts";
import type { Site } from "../site.config.ts";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (value: string): string => value.replace(/[&<>"']/g, (c) => ESCAPES[c] ?? c);

const external = `target="_blank" rel="noopener noreferrer"`;

const playIcon = `<svg class="icon-play" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M4 2.6v10.8a.6.6 0 0 0 .92.5l8.4-5.4a.6.6 0 0 0 0-1l-8.4-5.4a.6.6 0 0 0-.92.5Z"/></svg>`;
const pauseIcon = `<svg class="icon-pause" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z"/></svg>`;

export function renderHead(site: Site, hasAvatar: boolean): string {
  const url = `https://${site.domain}/`;
  const image = `${url}${site.video.poster.slice(1)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    description: site.description,
    url,
    sameAs: [site.github],
    knowsAbout: ["Rust", "Luau", "Roblox Studio", "Tauri", "TypeScript", "JavaScript", "Systems programming", "Electronics"],
    ...(hasAvatar ? { image: `${url}avatar.png` } : {}),
  };

  return [
    `<title>${esc(site.title)}</title>`,
    `<meta name="description" content="${esc(site.description)}" />`,
    `<meta name="author" content="${esc(site.name)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="theme-color" content="#000000" />`,
    `<meta name="color-scheme" content="dark" />`,
    // Runs before first paint so returning visitors never see the entrance flash.
    `<script>(function(c){c.add("js");try{if(!localStorage.getItem("bud:entered"))c.add("is-gated")}catch(e){c.add("is-gated")}})(document.documentElement.classList)</script>`,
    hasAvatar
      ? `<link rel="icon" href="/avatar.png" type="image/png" sizes="420x420" />`
      : `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    hasAvatar ? `<link rel="apple-touch-icon" href="/avatar.png" />` : "",
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:title" content="${esc(site.title)}" />`,
    `<meta property="og:description" content="${esc(site.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}

const gate = `
<div class="gate" role="dialog" aria-modal="true" aria-label="Welcome" data-gate>
  <div class="gate-scene">
    <div class="gate-sky" aria-hidden="true"><span class="sun"></span></div>
    <div class="gate-actions">
      <button type="button" class="gate-enter" data-enter="music">Enter</button>
      <button type="button" class="gate-quiet" data-enter="quiet">Enter without music</button>
    </div>
  </div>
</div>`;

function renderHero(site: Site): string {
  const { video } = site;
  return `
<section class="hero" id="top" aria-labelledby="name">
  <div class="media" data-media>
    <div class="media-frame">
      <img src="${esc(video.poster)}" alt="" width="1920" height="1080" fetchpriority="high" />
      <video muted playsinline preload="auto" aria-hidden="true" tabindex="-1" src="${esc(video.src)}" data-video data-start="${video.start}" data-end="${video.end}"></video>
    </div>
    <div class="blur blur-1"></div><div class="blur blur-2"></div><div class="blur blur-3"></div>
  </div>
  <div class="hero-text">
    <h1 id="name"><span>${esc(site.name)}</span></h1>
    <p class="role">${esc(site.role)}</p>
  </div>
  <button type="button" class="control video-toggle is-on" aria-label="Pause background video" data-video-toggle>${playIcon}${pauseIcon}</button>
</section>`;
}

const renderNav = (site: Site) => `
<a class="skip" href="#now">Skip to content</a>
<header class="nav" data-nav>
  <a class="nav-brand" href="#top" aria-label="${esc(site.name)}, back to top">${esc(site.name)}</a>
  <nav aria-label="Sections">
    <ul>${site.nav.map((n) => `<li><a href="#${esc(n.id)}" data-nav-link>${esc(n.label)}</a></li>`).join("")}</ul>
  </nav>
  <a class="nav-gh" href="${esc(site.github)}" ${external}>GitHub</a>
</header>`;

const section = (id: string, title: string, aside: string, body: string) => `
<section class="section" id="${id}" aria-labelledby="${id}-title">
  <header>
    <h2 id="${id}-title">${esc(title)}</h2>
    ${aside ? `<p>${esc(aside)}</p>` : ""}
  </header>
  <div class="section-body">${body}</div>
</section>`;

const skill = (s: Skill) =>
  `<li><h3>${esc(s.name)}</h3><p>${esc(s.description)}</p><span class="skill-status">${esc(s.status)}</span></li>`;

const chapter = (c: Chapter) =>
  `<li><p class="chapter-when">${esc(c.when)}</p><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p></li>`;

const item = (i: Item) => `<li><h4>${esc(i.title)}</h4><p>${esc(i.description)}</p></li>`;

function renderSections({ now, skills, journey, electronics }: Content): string {
  return [
    section("now", now.title, `Updated ${now.updated}`, `
      <p class="statement">${esc(now.statement)}</p>
      <p class="prose">${esc(now.body)}</p>`),
    section("skills", skills.title, skills.lead, `
      <ul class="skills">${skills.items.map(skill).join("")}</ul>
      <p class="prose">${esc(skills.tools)}</p>`),
    section("journey", journey.title, journey.lead, `
      <ol class="chapters">${journey.chapters.map(chapter).join("")}</ol>`),
    section("electronics", electronics.title, "", `
      <p class="statement">${esc(electronics.statement)}</p>
      <p class="prose">${esc(electronics.body)}</p>
      <h3 class="future-title">${esc(electronics.futureTitle)}</h3>
      <ul class="future">${electronics.future.map(item).join("")}</ul>`),
  ].join("");
}

function renderMusic({ music }: Site): string {
  const id = youtubeId(music.youtube);
  if (!id) throw new Error(`music.youtube is not a YouTube video link: "${music.youtube}"`);
  return `
<div class="music" data-music data-id="${esc(id)}" data-volume="${music.volume}">
  <button type="button" class="control" aria-label="Play music" data-music-toggle>${playIcon}${pauseIcon}</button>
  <p><span class="music-title">${esc(music.title)}</span> <a href="${esc(music.youtube)}" ${external} data-music-status>${esc(music.artist)}</a></p>
</div>
<div class="yt-host" aria-hidden="true" inert><div id="yt-player"></div></div>`;
}

export function renderBody(site: Site, content: Content): string {
  return `${gate}
<div class="page" data-page>${renderNav(site)}
<main>${renderHero(site)}
<div class="content">${renderSections(content)}</div>
</main>
<footer class="footer">
  <a href="${esc(site.github)}" ${external}>GitHub</a>
  <a href="${esc(site.source)}" ${external}>Source code</a>
  <button type="button" data-replay>Replay the entrance</button>
</footer>${renderMusic(site)}
</div>
<noscript><style>.music,.video-toggle,[data-replay]{display:none}</style></noscript>`;
}

function youtubeId(url: string): string | null {
  const u = new URL(url);
  return u.hostname.endsWith("youtu.be") ? u.pathname.slice(1) || null : u.searchParams.get("v");
}

export function renderSitemap(site: Site): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://${site.domain}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>
</urlset>
`;
}

export async function fetchAvatar(apiUrl: string): Promise<Uint8Array | null> {
  try {
    const res = await fetch(apiUrl, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`thumbnail API responded ${res.status}`);
    const json = (await res.json()) as { data?: { state?: string; imageUrl?: string }[] };
    const entry = json.data?.[0];
    if (entry?.state !== "Completed" || !entry.imageUrl) throw new Error(`thumbnail not ready (state: ${entry?.state})`);

    const img = await fetch(entry.imageUrl, { signal: AbortSignal.timeout(10_000) });
    if (!img.ok || !img.headers.get("content-type")?.startsWith("image/")) {
      throw new Error(`image download failed (${img.status} ${img.headers.get("content-type")})`);
    }
    return new Uint8Array(await img.arrayBuffer());
  } catch (err) {
    console.warn(`\n[avatar] Could not fetch headshot, using the fallback icon: ${(err as Error).message}\n`);
    return null;
  }
}
