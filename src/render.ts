import type { Content } from "../content.config.ts";
import type { Music, Site, Tab } from "../site.config.ts";
import { holly, renderBaubles, renderLights, santaHat } from "./christmas.ts";
import { esc, renderFooter, renderHeroIntro, renderNav, renderSections } from "./sections.ts";

export function renderHead(site: Site, hasAvatar: boolean): string {
  const url = `https://${site.domain}/`;
  const title = site.title;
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
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(site.description)}" />`,
    `<meta name="author" content="${esc(site.name)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="theme-color" content="#090909" />`,
    `<meta name="color-scheme" content="dark" />`,
    `<script>document.documentElement.classList.add("js")</script>`,
    hasAvatar
      ? `<link rel="icon" href="/avatar.png" type="image/png" sizes="150x150" />`
      : `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />`,
    hasAvatar ? `<link rel="apple-touch-icon" href="/avatar.png" />` : "",
    `<meta property="og:type" content="profile" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(site.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    hasAvatar ? `<meta property="og:image" content="${url}avatar.png" />` : "",
    `<meta name="twitter:card" content="summary" />`,
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`,
  ]
    .filter(Boolean)
    .join("\n    ");
}

const renderRole = (role: string) =>
  role
    .split(/\s*\/\s*/)
    .map((part, i) => `<span class="part">${i ? `<span class="sep">/</span> ` : ""}${esc(part)}</span>`)
    .join(" ");

export function renderBody(site: Site, content: Content, hasAvatar: boolean, song: Song | null): string {
  const avatar = hasAvatar
    ? `<img src="/avatar.png" alt="" width="150" height="150" fetchpriority="high" />`
    : `<span class="avatar-fallback">${esc(site.name.charAt(0).toUpperCase())}</span>`;

  return `
<div class="backdrop" aria-hidden="true">
  <canvas class="snow" data-snow></canvas>
  <div class="frost"></div>
  <div class="grain"></div>
</div>${renderNav(site, hasAvatar)}
<main>
<section class="hero" id="top" aria-labelledby="name">
<div class="glow" aria-hidden="true"></div>${renderBaubles()}${renderLights()}
<div class="stage">
  <article class="card">
    ${holly}
    <div class="card-main">
      <div class="avatar-wrap"><div class="avatar">${avatar}</div>${santaHat}</div>
      <div class="identity">
        <h1 id="name">${esc(site.name)}</h1>
        <p class="role">${renderRole(site.role)}</p>
      </div>
      ${site.tabs.length ? renderToggle() : ""}
    </div>
    ${site.tabs.length ? renderDrawer(site.tabs) : ""}
  </article>${renderHeroIntro(site, content)}
</div>
</section>${renderSections(content)}
</main>${renderFooter(site)}
${song ? renderMusic(song) : ""}
<noscript><style>.drawer{grid-template-rows:1fr}.drawer-inner{opacity:1}.toggle{display:none}.music{display:none}</style></noscript>`;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  loop: boolean;
  autoplay: boolean;
}

const icon = (body: string, size = 16) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false">${body}</svg>`;

const noteIcon = icon(`<path fill="currentColor" d="M9 17.5a3 3 0 1 1-2-2.83V5.6a1 1 0 0 1 .76-.97l10-2.5A1 1 0 0 1 19 3.1v11.4a3 3 0 1 1-2-2.83V7.28l-8 2v8.22Z"/>`, 20);
const playIcon = icon(`<path fill="currentColor" d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z"/>`, 20);
const pauseIcon = icon(`<rect fill="currentColor" x="6" y="5" width="4" height="14" rx="1.2"/><rect fill="currentColor" x="14" y="5" width="4" height="14" rx="1.2"/>`, 20);

function renderMusic(song: Song): string {
  return `
<div class="music" data-music data-video="${esc(song.id)}" data-loop="${song.loop}" data-autoplay="${song.autoplay}">
  <button type="button" class="music-btn" aria-expanded="false" aria-controls="music-pop" aria-label="Music player: ${esc(song.title)}" data-music-btn>
    <span class="music-note">${noteIcon}</span>
    <span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>
  </button>
  <div class="music-pop" id="music-pop" role="group" aria-label="Music player" data-music-pop>
    <div class="music-card">
      <button type="button" class="play" aria-label="Play" data-play>
        <span class="play-icon">${playIcon}</span><span class="pause-icon">${pauseIcon}</span>
      </button>
      <div class="music-info">
        <p class="music-title" title="${esc(song.title)}">${esc(song.title)}</p>
        <p class="music-artist" data-music-status>${esc(song.artist)}</p>
        <input type="range" class="seek" min="0" max="1" step="0.1" value="0" aria-label="Seek" disabled data-seek />
        <div class="times"><span data-current>0:00</span><span data-duration>--:--</span></div>
      </div>
    </div>
  </div>
</div>
<div class="yt-host" aria-hidden="true"><div id="yt-player"></div></div>`;
}

export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.endsWith("youtu.be")) return u.pathname.slice(1) || null;
    return u.searchParams.get("v") ?? u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/)?.[1] ?? null;
  } catch {
    return null;
  }
}

export async function fetchSong(music: Music | undefined): Promise<Song | null> {
  if (!music) return null;
  const id = youtubeId(music.youtube);
  if (!id) throw new Error(`music.youtube is not a YouTube video link: "${music.youtube}"`);

  let title = music.title;
  let artist = music.artist;
  if (!title || !artist) {
    try {
      const res = await fetch(
        `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`,
        { signal: AbortSignal.timeout(10_000) },
      );
      if (res.status === 401 || res.status === 403) {
        console.warn(`\n[music] The video owner has disabled embedding for ${id}; it will not play on the site.\n`);
      }
      if (!res.ok) throw new Error(`oEmbed responded ${res.status}`);
      const info = (await res.json()) as { title?: string; author_name?: string };
      title ??= info.title;
      artist ??= info.author_name;
    } catch (err) {
      console.warn(`\n[music] Could not fetch song info, using fallbacks: ${(err as Error).message}\n`);
    }
  }
  return {
    id,
    title: title ?? "Untitled track",
    artist: artist ?? "YouTube",
    loop: music.loop ?? true,
    autoplay: music.autoplay ?? false,
  };
}

const chevron = `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const renderToggle = () =>
  `<button type="button" class="toggle" aria-expanded="false" aria-controls="drawer" aria-label="Show more about me" data-toggle>${chevron}</button>`;

function renderDrawer(tabs: Tab[]): string {
  const tabButtons = tabs
    .map(
      (t, i) =>
        `<button type="button" role="tab" class="tab" id="tab-${esc(t.id)}" aria-controls="panel-${esc(t.id)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(t.label)}</button>`,
    )
    .join("");

  const panels = tabs
    .map(
      (t, i) => `
          <div role="tabpanel" class="tab-panel" id="panel-${esc(t.id)}" aria-labelledby="tab-${esc(t.id)}" tabindex="0"${i === 0 ? "" : " hidden"}>
            <ul class="chips">
              ${t.items
                .map(
                  (item) =>
                    `<li class="chip"><span class="chip-dot" aria-hidden="true"${item.color ? ` style="--dot:${esc(item.color)}"` : ""}></span>${esc(item.name)}</li>`,
                )
                .join("\n              ")}
            </ul>
          </div>`,
    )
    .join("");

  return `<div class="drawer" id="drawer" data-drawer>
      <div class="drawer-inner">
        <div class="drawer-body">
          <div class="tabs" role="tablist" aria-label="About ${tabs.length === 1 ? esc(tabs[0]!.label.toLowerCase()) : "me"}">${tabButtons}</div>${panels}
        </div>
      </div>
    </div>`;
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
    console.warn(`\n[avatar] Could not fetch headshot, using monogram fallback: ${(err as Error).message}\n`);
    return null;
  }
}
