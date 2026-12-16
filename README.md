# webpage

Personal developer portfolio for Bud - Luau/Roblox background, currently learning Rust, Tauri and native application development, with a side of electronics.

Live: https://budioustheiii.github.io/webpage/

## Editing content

All written content is data, not markup:

| File | What's in it |
| --- | --- |
| `content.config.ts` | Every section: experience, "What I'm Doing", the journey timeline, electronics, engineering principles |
| `site.config.ts` | Name, role, links, the profile-card tabs, nav items, music |

When your focus changes, update `content.now` (and bump `content.now.updated`).
Status badges:

| Status | Meaning |
| --- | --- |
| `experienced` | Real, sustained experience |
| `learning` | Actively learning and building with it right now |
| `used` | Have written real code with it |
| `exploring` | Still getting familiar with it |
| `future` | An ambition, not something done yet |

## Development

```sh
npm install
npm run dev      # local dev server
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
```

The page is rendered to static HTML at build time (`src/render.ts`, `src/sections.ts`); the only client-side JavaScript is the snow backdrop, music player, nav highlighting and scroll reveals. Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.
