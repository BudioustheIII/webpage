export const site = {
  name: "Bud",
  role: "Electronics Engineer / Developer",
  domain: "bud.is-a.dev",
  title: "Bud - Electronics Engineer and Developer",
  description:
    "Bud - developer and electronics tinkerer. Two years of Luau and Roblox Studio, now learning Rust, Tauri and native application development.",
  github: "https://github.com/BudioustheIII",
  source: "https://github.com/BudioustheIII/webpage",

  avatarApi: "https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=7604549581&size=150x150&format=Png",

  tabs: [
    {
      id: "languages",
      label: "Languages",
      items: [
        { name: "Rust", color: "#DEA584" },
        { name: "Luau", color: "#00A2FF" },
      ],
    },
    {
      id: "now",
      label: "Now",
      items: [{ name: "Rust" }, { name: "Tauri" }, { name: "Systems programming" }, { name: "Electronics" }],
    },
  ] as Tab[],

  nav: [
    { id: "experience", label: "Experience" },
    { id: "now", label: "Now" },
    { id: "journey", label: "Journey" },
    { id: "electronics", label: "Electronics" },
    { id: "approach", label: "Approach" },
  ],

  music: {
    youtube: "https://www.youtube.com/watch?v=nx32Ue0AAA0",
    loop: true,
    autoplay: true,
  } as Music | undefined,
};

export interface Music {
  youtube: string;
  title?: string;
  artist?: string;
  loop?: boolean;
  autoplay?: boolean;
}

export interface Tab {
  id: string;
  label: string;
  items: { name: string; color?: string }[];
}

export type Site = typeof site;
