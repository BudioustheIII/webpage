export type Status = "experienced" | "learning" | "used" | "exploring" | "future";

export interface Language {
  name: string;
  color: string;
  status: Status;
  statusLabel: string;
  summary: string;
  points: string[];
  note?: string;
}

export interface Tech {
  name: string;
  color: string;
  status: Status;
  description: string;
}

export interface Tool {
  name: string;
  description: string;
}

export interface Chapter {
  title: string;
  tag: string;
  body: string[];
  focus: string[];
  current?: boolean;
}

export interface Card {
  title: string;
  description: string;
}

export const content = {
  intro:
    "I got into programming through Luau and Roblox Studio, spent around two years building game systems there, and I'm now learning Rust and how native desktop applications work. Away from the keyboard, I experiment with electronics - and occasionally burn something out.",

  experience: {
    title: "Technical Background",
    lead: "The languages and tools I've actually worked with, and honestly where I am with each one. No percentage bars - just status.",

    primary: [
      {
        name: "Rust",
        color: "#DEA584",
        status: "learning",
        statusLabel: "Currently learning & developing",
        summary:
          "The language I'm spending most of my time on right now. I'm working through it deliberately, building a solid base before reaching for the advanced parts.",
        points: [
          "Learning the language's programming fundamentals",
          "Exploring ownership, borrowing and how Rust enforces memory safety",
          "Building an understanding of systems programming",
          "Exploring application development in Rust",
          "Working with Tauri and how it integrates a Rust core with frontend technologies",
          "Learning how a native application communicates with its other components",
        ],
        note: "Still early in the journey - I'm not claiming expertise in Rust's advanced concepts yet.",
      },
      {
        name: "Luau",
        color: "#00A2FF",
        status: "experienced",
        statusLabel: "≈ 2 years of experience",
        summary:
          "Where I learned to program. Luau is Roblox's scripting language, and Roblox Studio is where I first turned ideas into working systems.",
        points: [
          "Game development in Roblox Studio",
          "Writing modular, reusable code",
          "Server-side and client-side scripting, and the boundary between them",
          "Building game mechanics and systems",
          "Working within Roblox's engine and development environment",
          "Debugging, optimizing and improving code architecture",
        ],
        note: "No longer my primary focus - but still very much part of what I do.",
      },
    ] as Language[],

    others: [
      {
        name: "TypeScript",
        color: "#3178C6",
        status: "used",
        description: "JavaScript with a type system. This website is written in it.",
      },
      {
        name: "JavaScript",
        color: "#F7DF1E",
        status: "used",
        description: "The language of the web, and of the interface layer in a Tauri app.",
      },
      {
        name: "HTML & CSS",
        color: "#E34F26",
        status: "exploring",
        description: "The structure and styling behind web pages and Tauri interfaces.",
      },
      {
        name: "React",
        color: "#61DAFB",
        status: "exploring",
        description: "Component-based UI - one of the frontend options that pairs with Tauri.",
      },
      {
        name: "C++",
        color: "#659AD2",
        status: "exploring",
        description: "Another systems language. Useful context next to Rust, and common in embedded work.",
      },
    ] as Tech[],

    tools: [
      { name: "Roblox Studio", description: "Where my Luau work lives" },
      { name: "Tauri", description: "Desktop apps with a Rust core and a web UI" },
      { name: "Cargo", description: "Rust's build tool and package manager" },
      { name: "Git & GitHub", description: "Version control and hosting" },
      { name: "Vite", description: "Builds this website" },
      { name: "GitHub Pages", description: "Hosts this website" },
    ] as Tool[],
  },

  now: {
    title: "What I'm Doing",
    updated: "December 2026",
    lead: "My main focus right now is Rust and native application development.",

    current: {
      label: "Currently exploring",
      items: ["Rust", "Tauri", "Systems Programming"],
    },
    previous: {
      label: "Previous primary focus",
      items: ["Luau", "Roblox Studio", "Game Development"],
    },

    points: [
      "Focusing more heavily on Rust",
      "Learning how native applications work internally",
      "Exploring how a Rust backend and a frontend interface communicate",
      "Learning application architecture and systems programming",
      "Experimenting with Tauri and desktop application development",
      "Gradually shifting my primary attention away from Roblox and Luau",
    ],

    note: "This is a shift, not a goodbye. I'm not abandoning Luau - I'm exploring a different area of software engineering and putting more of my attention into application development.",

    concepts: [
      "Ownership & borrowing",
      "Memory safety",
      "Frontend ↔ backend communication",
      "Application architecture",
      "Systems programming",
      "Performance",
    ],
  },

  journey: {
    title: "My Development Journey",
    lead: "How I got into programming, and how my interests have changed along the way.",
    chapters: [
      {
        title: "Discovering Luau",
        tag: "Where it started",
        body: [
          "I first came across Luau, Roblox's programming language, through Roblox development. It was my introduction to programming and scripting - the first time I saw that a few lines of code could make something in a world move, react or change.",
          "That idea, that code is what turns a static scene into an interactive experience, is what pulled me in.",
        ],
        focus: [
          "Discovering programming through Roblox",
          "Getting familiar with Luau",
          "Connecting scripts to game behaviour",
          "Starting to experiment with code",
        ],
      },
      {
        title: "Learning and Improving",
        tag: "Getting serious",
        body: [
          "I kept learning Luau and kept improving. Over time, the goal shifted from writing a script that works to writing code that is organized, reusable and easy to fix.",
          "This was where programming became more than simply writing scripts.",
        ],
        focus: [
          "Writing scripts",
          "Creating reusable modules",
          "Understanding client-server architecture",
          "Building gameplay systems",
          "Debugging and solving technical problems",
          "Organizing larger codebases",
        ],
      },
      {
        title: "Exploring Application Development",
        tag: "Looking beyond Roblox",
        body: [
          "Eventually I became interested in software outside Roblox. I wanted to understand how desktop applications are made, how their interfaces work, and how native software interacts with the operating system underneath.",
          "That led me to Rust and Tauri. Tauri combines a native core written in Rust with an interface built from web technologies - and understanding how those two halves work together pulled me towards systems programming.",
        ],
        focus: [
          "Moving beyond game scripting",
          "Discovering desktop application architecture",
          "Exploring Rust",
          "Learning how Tauri combines native functionality with web technologies",
          "Developing an interest in systems programming",
        ],
      },
      {
        title: "Rust and Systems Development",
        tag: "Currently",
        current: true,
        body: [
          "Today, my focus is increasingly on Rust and application development. I'm continuing to learn, experiment and build my understanding one concept at a time.",
        ],
        focus: [
          "Rust programming",
          "Native desktop applications",
          "Application architecture",
          "Systems-level concepts",
          "Backend/frontend communication",
          "Performance and software engineering",
        ],
      },
    ] as Chapter[],
    closing:
      "The journey is far from over. There's always another system to understand, another language to explore, and another problem to solve.",
  },

  electronics: {
    title: "Beyond Software: Electronics & Engineering",
    lead: "My interests don't stop at the edge of the screen. Alongside programming, I'm into electronics engineering - working with real components, building circuits and finding out how physical systems actually behave.",

    experience: [
      { title: "Electronic components", description: "Getting to know how parts behave, on their own and together." },
      { title: "Circuit experimentation", description: "Building circuits to see whether they do what I expect them to." },
      { title: "Hardware projects", description: "Turning ideas into physical builds." },
      { title: "Testing & troubleshooting", description: "Working out why something isn't behaving the way it should." },
      { title: "How systems work", description: "Understanding electronic systems, not just assembling them." },
      { title: "Learning by doing", description: "Most of what I know came from hands-on experiments." },
    ] as Card[],

    quote:
      "Learning electronics engineering is a real pain in the backend sometimes. Components get destroyed, circuits don't behave as expected, and experiments occasionally end with something burning out. But every failure teaches something.",

    method: {
      title: "Learning through experimentation",
      body: "Electronics is a field where theory and practice have to work together. The theory says what should happen; the bench shows what actually does. Most of the learning happens in the gap between the two.",
      steps: [
        { title: "Understand", description: "Components and how they behave" },
        { title: "Fundamentals", description: "The circuit basics underneath" },
        { title: "Test", description: "Try the design for real" },
        { title: "Diagnose", description: "Explain the unexpected behaviour" },
        { title: "Improve", description: "Make it more reliable" },
        { title: "Learn", description: "Keep what the failures taught" },
      ] as Card[],
    },

    mindset: {
      title: "Current engineering mindset",
      body: "After a lot of experimentation and more than a few failures, I can now approach certain projects with better preparation - planning before building, and getting them done more efficiently with fewer mistakes. I'm still learning, but each project starts from a better place than the last.",
      before: { label: "Earlier", text: "Lots of trial and error, lots of mistakes, and lessons learned the hard way." },
      after: { label: "Now", text: "Better preparation up front, fewer mistakes, and more efficient builds." },
    },

    future: {
      title: "Where I Want to Go",
      lead: "Where I'd like my two interests to meet. These are ambitions, not achievements - the direction I'm heading, not somewhere I've arrived.",
      items: [
        { title: "Software × Electronics", description: "Bringing my two interests together instead of keeping them separate." },
        { title: "Embedded systems", description: "Software that runs directly on hardware - somewhere Rust's focus on safety and control could fit naturally." },
        { title: "Hardware–software integration", description: "Understanding the whole path from a line of code to something physical happening." },
        { title: "Robotics & automation", description: "Systems that sense, decide and act in the real world." },
      ] as Card[],
    },
  },

  approach: {
    title: "How I Approach Engineering",
    lead: "A few principles I try to work by - most of them learned the hard way.",
    principles: [
      { title: "Understand before implementing", description: "Know what a system needs to do, and why, before writing the code that does it." },
      { title: "Experiment, don't blindly assume", description: "Test the idea. Reality is the final reviewer - especially in electronics." },
      { title: "Fix the cause, not the symptom", description: "Debug the underlying problem instead of hiding it behind a workaround." },
      { title: "Prefer maintainable, reusable code", description: "Write code that the next person - usually future me - can read, reuse and change." },
      { title: "Learn from failures", description: "Every broken build and burnt-out component carries information. Use it." },
      { title: "Keep exploring", description: "Keep picking up technologies outside my comfort zone. That's how I got from Luau to Rust." },
    ] as Card[],
  },
};

export type Content = typeof content;
