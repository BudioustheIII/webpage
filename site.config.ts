export const site = {
  name: "Bud",
  role: "Developer / Electronics Engineer",
  domain: "itsbud.is-a.dev",
  title: "Bud - Developer and Electronics Engineer",
  description:
    "Bud - developer and electronics tinkerer. Two years of Luau and Roblox Studio, now learning Rust, Tauri and native application development.",
  github: "https://github.com/BudioustheIII",
  source: "https://github.com/BudioustheIII/webpage",

  avatarApi: "https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=7604549581&size=420x420&format=Png",

  nav: [
    { id: "now", label: "Now" },
    { id: "skills", label: "Skills" },
    { id: "journey", label: "Journey" },
    { id: "electronics", label: "Electronics" },
  ],

  /** Files live in public/. The loop skips the fades from and to black baked into the video. */
  video: {
    src: "/cutscene.mp4",
    /** Must be the frame at `end`, so the loop can hold on it while the video rewinds. */
    poster: "/cutscene-poster.jpg",
    start: 1.15,
    end: 28.3,
  },

  music: {
    youtube: "https://www.youtube.com/watch?v=inmtIsvuLQ0",
    title: "Cozy winter lofi",
    artist: "Lofi Girl",
    volume: 45,
  } as Music,
};

export interface Music {
  youtube: string;
  title: string;
  artist: string;
  /** 0 to 100 */
  volume: number;
}

export type Site = typeof site;
