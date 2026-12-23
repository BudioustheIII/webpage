# webpage

Personal developer portfolio for Bud - Luau/Roblox background, currently learning Rust, Tauri and native application development, with a side of electronics.

Live: https://budioustheiii.github.io/webpage/

> [!IMPORTANT]
> Accepting Merge/PRs to update ./public/api/v1/data.json to further expand the list of blocked UGCS.

## Other projects

- [Roblox UGC Blocker](./roblock/readme.md) - a collection of blocked Roblox UGC avatar item IDs, with the reason for each and a script to use them in your game.

## Editing content

All written content is data, not markup:

| File | What's in it |
| --- | --- |
| `content.config.ts` | The four sections: now, skills, journey, electronics |
| `site.config.ts` | Name, role, links, nav items, hero video, music |

When your focus changes, update `content.now` (and bump `content.now.updated`).

The hero video and its still image are `public/cutscene.mp4` and `public/cutscene-poster.jpg`. If you replace the video, set `video.start` and `video.end` in `site.config.ts` and export the frame at `end` as the still.

## Development

```sh
npm install
npm run dev      # local dev server
npm run build    # typecheck + production build into dist/
npm run preview  # serve the production build
```

The page is rendered to static HTML at build time (`src/render.ts`). Client-side JavaScript covers the first-visit entrance (`entrance.ts`), the looping hero video (`video.ts`), the music (`music.ts`) and nav highlighting (`nav.ts`). Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`.
