import { defineConfig, type Plugin } from "vite";
import { content } from "./content.config.ts";
import { site } from "./site.config.ts";
import { fetchAvatar, renderBody, renderHead, renderSitemap } from "./src/render.ts";

function sitePlugin(): Plugin {
  let base = "/";
  let avatar: Promise<Uint8Array | null> | undefined;
  const getAvatar = () => (avatar ??= fetchAvatar(site.avatarApi));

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
      const hasAvatar = (await getAvatar()) !== null;

      return html
        .replace("</head>", () => `${renderHead(site, hasAvatar)}\n  </head>`)
        .replace("<body>", () => `<body>${renderBody(site, content)}`)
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
  base: "./",
  plugins: [sitePlugin()],
  build: { target: "es2020" },
});
