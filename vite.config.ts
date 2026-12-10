import { defineConfig, type Plugin } from "vite";
import { content } from "./content.config.ts";
import { site } from "./site.config.ts";
import { fetchAvatar, fetchSong, renderBody, renderHead, renderSitemap, type Song } from "./src/render.ts";

function sitePlugin(): Plugin {
  let base = "/";
  let avatar: Promise<Uint8Array | null> | undefined;
  const getAvatar = () => (avatar ??= fetchAvatar(site.avatarApi));
  let song: Promise<Song | null> | undefined;
  const getSong = () => (song ??= fetchSong(site.music));

  return {
    name: "bud-site",

    configureServer(server) {
      server.middlewares.use("/avatar.png", async (_req, res, next) => {
        const bytes = await getAvatar();
        if (!bytes) return next();
        res.setHeader("Content-Type", "image/png");
        res.end(bytes);
      });
    },
    configResolved(config) {
      base = config.base;
    },

    transformIndexHtml: {
    order: "pre",
    async handler(html) {
      const [bytes, track] = await Promise.all([getAvatar(), getSong()]);
      const hasAvatar = bytes !== null;

      return html
        .replace("</head>", () => `${renderHead(site, hasAvatar)}\n  </head>`)
        .replace("<body>", () => `<body>${renderBody(site, content, hasAvatar, track)}`)
        .replaceAll('src="/', `src="${base}`)
        .replaceAll('href="/', `href="${base}`);
    },
  },

    async generateBundle() {
      const bytes = await getAvatar();
      if (bytes) this.emitFile({ type: "asset", fileName: "avatar.png", source: bytes });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(site) });
    },
  };
}

export default defineConfig({
  base: "/webpage/",
  plugins: [sitePlugin()],
  build: { target: "es2020" },
});
