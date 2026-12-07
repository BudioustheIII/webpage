export const site = {
  name: "Bud",
  role: "Electronics Engineer / Developer",
  domain: "bud.is-a.dev",
  title: "Bud - Electronics Engineer and Developer",
  description: "Bud — Electronics Engineer / Developer.",

  avatarApi: "https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=7604549581&size=150x150&format=Png",

  tabs: [
    {
      id: "languages",
      label: "Languages",
      items: [
        { name: "Python", color: "#F28C28" },
        { name: "Luau", color: "#00A2FF" },
        { name: "Rust", color: "#DEA584" },
      ],
    },
  ] as Tab[],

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
