interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  setVolume(volume: number): void;
}

declare global {
  interface Window {
    YT?: { Player: new (el: HTMLElement, options: Record<string, unknown>) => YTPlayer };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const ENDED = 0;
const PLAYING = 1;
const PAUSED = 2;
const PREF = "bud:music";

const readPref = () => {
  try {
    return localStorage.getItem(PREF);
  } catch {
    return null;
  }
};
const savePref = (value: "on" | "off") => {
  try {
    localStorage.setItem(PREF, value);
  } catch {
    // Private mode: the choice just isn't remembered.
  }
};

export interface MusicControl {
  play(): void;
  pause(): void;
  /** Plays unless the visitor turned music off before, waiting for a first interaction if the browser requires one. */
  resume(): void;
}

export function initMusic(): MusicControl {
  const root = document.querySelector<HTMLElement>("[data-music]")!;
  const toggle = root.querySelector<HTMLButtonElement>("[data-music-toggle]")!;
  const status = root.querySelector<HTMLElement>("[data-music-status]")!;

  let wanted = false;
  let player: YTPlayer | undefined;

  const show = (playing: boolean) => {
    toggle.classList.toggle("is-on", playing);
    toggle.setAttribute("aria-label", playing ? "Pause music" : "Play music");
  };

  const fail = (message: string) => {
    wanted = false;
    show(false);
    toggle.disabled = true;
    status.textContent = message;
  };

  const create = () => {
    const instance: YTPlayer = new window.YT!.Player(document.getElementById("yt-player")!, {
      host: "https://www.youtube-nocookie.com",
      videoId: root.dataset.id,
      width: 200,
      height: 200,
      playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0 },
      events: {
        onReady: () => {
          player = instance;
          player.setVolume(Number(root.dataset.volume));
          if (wanted) player.playVideo();
        },
        onStateChange: ({ data }: { data: number }) => {
          if (data === PLAYING) {
            show(true);
            disarm();
          } else if (data === PAUSED) {
            show(false);
          } else if (data === ENDED) {
            instance.seekTo(0, true);
            instance.playVideo();
          }
        },
        onError: () => fail("can't be played right now"),
      },
    });
  };

  // Loaded up front so the visitor's click can start playback immediately.
  window.onYouTubeIframeAPIReady = create;
  const script = document.createElement("script");
  script.src = "https://www.youtube.com/iframe_api";
  script.onerror = () => fail("is blocked by your browser");
  document.head.append(script);

  const play = () => {
    wanted = true;
    player?.playVideo();
  };
  const pause = () => {
    wanted = false;
    disarm();
    show(false);
    player?.pauseVideo();
  };

  const unlock = (e: Event) => {
    if (!toggle.contains(e.target as Node)) play();
  };
  const events = ["pointerup", "keydown"];
  const disarm = () => events.forEach((type) => document.removeEventListener(type, unlock, true));

  toggle.addEventListener("click", () => {
    if (toggle.classList.contains("is-on")) {
      pause();
      savePref("off");
    } else {
      play();
      savePref("on");
    }
  });

  return {
    play: () => {
      savePref("on");
      play();
    },
    pause: () => {
      savePref("off");
      pause();
    },
    resume: () => {
      if (readPref() === "off") return;
      events.forEach((type) => document.addEventListener(type, unlock, true));
      play();
    },
  };
}
