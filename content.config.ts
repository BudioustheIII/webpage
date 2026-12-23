export interface Skill {
  name: string;
  status: string;
  description: string;
}

export interface Item {
  title: string;
  description: string;
}

export interface Chapter {
  title: string;
  when: string;
  body: string;
}

export const content = {
  now: {
    title: "Now",
    updated: "December 2026",
    statement:
      "I learned to program by building game systems in Roblox Studio. Now I'm learning Rust and how native desktop applications work.",
    body: "Most of my time goes into Rust, Tauri and systems programming: how a Rust backend talks to its interface, and what an application is doing underneath. It's a shift, not a goodbye. Luau is still very much part of what I do.",
  },

  skills: {
    title: "Skills",
    lead: "What I've worked with, and honestly where I am with each one.",
    items: [
      {
        name: "Luau",
        status: "About 2 years",
        description: "Where I learned to program. Game mechanics, modular code, and the boundary between client and server.",
      },
      {
        name: "Rust",
        status: "Learning now",
        description: "Ownership, borrowing and the fundamentals first, before I reach for the advanced parts.",
      },
      { name: "TypeScript", status: "Used", description: "This website is written in it." },
      { name: "JavaScript", status: "Used", description: "The language of the web, and the interface layer in a Tauri app." },
      { name: "HTML and CSS", status: "Exploring", description: "The structure and styling behind web pages and Tauri interfaces." },
      { name: "React", status: "Exploring", description: "One of the frontend options that pairs with Tauri." },
      { name: "C++", status: "Exploring", description: "Useful context next to Rust, and common in embedded work." },
    ] as Skill[],
    tools: "I also use Roblox Studio, Tauri, Cargo, Git and GitHub, and Vite.",
  },

  journey: {
    title: "Journey",
    lead: "How I got into programming, and how my interests have changed along the way.",
    chapters: [
      {
        title: "Discovering Luau",
        when: "Where it started",
        body: "I came across Luau through Roblox development. It was the first time I saw that a few lines of code could make something in a world move, react or change, and that's what pulled me in.",
      },
      {
        title: "Learning and improving",
        when: "Getting serious",
        body: "The goal shifted from writing a script that works to writing code that is organized, reusable and easy to fix.",
      },
      {
        title: "Looking beyond Roblox",
        when: "Applications",
        body: "I wanted to understand how desktop applications are made and how native software interacts with the operating system. That led me to Tauri, which pairs a Rust core with an interface built from web technologies.",
      },
      {
        title: "Rust and systems",
        when: "Today",
        body: "I'm continuing to learn, experiment and build my understanding one concept at a time.",
      },
    ] as Chapter[],
  },

  electronics: {
    title: "Electronics",
    statement: "Components get destroyed, circuits don't behave as expected, and experiments occasionally end with something burning out. But every failure teaches something.",
    body: "Alongside programming I build circuits, test them, and work out why they aren't behaving the way they should. The theory says what should happen; the bench shows what actually does. After more than a few failures, I now plan before I build and make fewer mistakes.",
    futureTitle: "Where I want to go",
    future: [
      { title: "Embedded systems", description: "Software that runs directly on hardware, where Rust's focus on safety and control could fit naturally." },
      { title: "Hardware and software together", description: "Understanding the whole path from a line of code to something physical happening." },
      { title: "Robotics and automation", description: "Systems that sense, decide and act in the real world." },
    ] as Item[],
  },
};

export type Content = typeof content;
