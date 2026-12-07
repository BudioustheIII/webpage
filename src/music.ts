interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  seekTo(seconds: number, allowSeekAhead: boolean): void;
  getCurrentTime(): number;
  getDuration(): number;
}

interface YTNamespace {
  Player: new (el: HTMLElement, options: Record<string, unknown>) => YTPlayer;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const STATE = { ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3 } as const;

const fmt = (s: number) => {
  if (!Number.isFinite(s) || s < 0) s = 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, "0");
  return h ? `${h}:${m.toString().padStart(2, "0")}:${sec}` : `${m}:${sec}`;
};

let apiPromise: Promise<YTNamespace> | undefined;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  return (apiPromise ??= new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => reject(new Error("YouTube player could not be loaded"));
    document.head.append(script);
  }));
}

export function initMusic(): void {
  const root = document.querySelector<HTMLElement>("[data-music]");
  const btn = root?.querySelector<HTMLButtonElement>("[data-music-btn]");
  const pop = root?.querySelector<HTMLElement>("[data-music-pop]");
  const playBtn = root?.querySelector<HTMLButtonElement>("[data-play]");
  const seek = root?.querySelector<HTMLInputElement>("[data-seek]");
  const current = root?.querySelector<HTMLElement>("[data-current]");
  const durationEl = root?.querySelector<HTMLElement>("[data-duration]");
  const status = root?.querySelector<HTMLElement>("[data-music-status]");
  const host = document.getElementById("yt-player");
  if (!root || !btn || !pop || !playBtn || !seek || !current || !durationEl || !status || !host) return;

  const videoId = root.dataset.video ?? "";
  const loop = root.dataset.loop === "true";
  const artist = status.textContent ?? "";

  let closeTimer: number | undefined;
  let scrubbing = false;

  const isOpen = () => root.classList.contains("is-open");
  const open = () => {
    window.clearTimeout(closeTimer);
    if (isOpen()) return;
    root.classList.add("is-open");
    btn.setAttribute("aria-expanded", "true");
    pop.inert = false;
    void getPlayer().catch(() => undefined);
  };
  const close = () => {
    window.clearTimeout(closeTimer);
    if (scrubbing || !isOpen()) return;
    const hadFocus = pop.contains(document.activeElement);
    root.classList.remove("is-open");
    btn.setAttribute("aria-expanded", "false");
    pop.inert = true;
    if (hadFocus) btn.focus();
  };
  const closeSoon = () => {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(close, 280);
  };

  pop.inert = true;

  root.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && open());
  root.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && closeSoon());

  let lastPointer = "";
  btn.addEventListener("pointerdown", (e) => (lastPointer = e.pointerType));
  btn.addEventListener("click", () => {
    if (lastPointer === "mouse") open();
    else if (isOpen()) close();
    else open();
    lastPointer = "";
  });

  root.addEventListener("focusout", (e) => {
    const next = e.relatedTarget as Node | null;
    if (next && root.contains(next)) return;
    if (!root.matches(":hover")) closeSoon();
  });
  document.addEventListener("pointerdown", (e) => {
    if (isOpen() && !root.contains(e.target as Node)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isOpen()) {
      close();
      btn.focus();
    }
  });

  let playerPromise: Promise<YTPlayer> | undefined;
  let ticker: number | undefined;
  let duration = 0;
  let actuallyPlaying = false;
  let userPaused = false;
  let onPlaying: (() => void) | undefined;

  const setPlaying = (playing: boolean) => {
    root.classList.toggle("is-playing", playing);
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  };

  const paint = (time: number) => {
    current.textContent = fmt(time);
    seek.value = String(time);
    seek.style.setProperty("--progress", duration ? `${(time / duration) * 100}%` : "0%");
    seek.setAttribute("aria-valuetext", `${fmt(time)} of ${fmt(duration)}`);
  };

  const fail = (message: string) => {
    root.classList.add("has-error");
    status.textContent = message;
    playBtn.disabled = true;
    seek.disabled = true;
    setPlaying(false);
  };

  const getPlayer = (): Promise<YTPlayer> => {
    return (playerPromise ??= loadYouTubeApi().then(
      (YT) =>
        new Promise<YTPlayer>((resolve) => {
          root.classList.add("is-loading");
          const player: YTPlayer = new YT.Player(host!, {
            host: "https://www.youtube-nocookie.com",
            videoId,
            width: 200,
            height: 200,
            playerVars: { controls: 0, disablekb: 1, fs: 0, playsinline: 1, rel: 0, iv_load_policy: 3 },
            events: {
              onReady: () => {
                root.classList.remove("is-loading");
                duration = player.getDuration();
                if (duration > 0) {
                  seek.max = String(duration);
                  seek.disabled = false;
                  durationEl.textContent = fmt(duration);
                } else {
                  durationEl.textContent = "LIVE";
                }
                resolve(player);
              },
              onStateChange: (e: { data: number }) => {
                const playing = e.data === STATE.PLAYING || e.data === STATE.BUFFERING;
                setPlaying(playing);
                actuallyPlaying = e.data === STATE.PLAYING;
                if (actuallyPlaying) onPlaying?.();
                window.clearInterval(ticker);
                if (playing) {
                  ticker = window.setInterval(() => !scrubbing && paint(player.getCurrentTime()), 250);
                }
                if (e.data === STATE.ENDED) {
                  paint(0);
                  if (loop) {
                    player.seekTo(0, true);
                    player.playVideo();
                  }
                }
              },
              onError: (e: { data: number }) => {
                root.classList.remove("is-loading");
                fail(e.data === 101 || e.data === 150 ? "Embedding disabled by the owner" : "Couldn't play this track");
              },
            },
          });
        }),
    ));
  };

  playBtn.addEventListener("click", async () => {
    const wantPlay = !root.classList.contains("is-playing");
    userPaused = !wantPlay;
    setPlaying(wantPlay);
    try {
      const player = await getPlayer();
      if (wantPlay) player.playVideo();
      else player.pauseVideo();
      status.textContent = artist;
    } catch {
      fail("Player blocked (ad blocker?)");
    }
  });

  if (root.dataset.autoplay === "true") {
    const unlockEvents = ["pointerdown", "pointerup", "touchend", "keydown"];

    const tryPlay = () => {
      if (userPaused || actuallyPlaying) return;
      getPlayer()
        .then((player) => !userPaused && !actuallyPlaying && player.playVideo())
        .catch(() => fail("Player blocked (ad blocker?)"));
    };

    const onInteraction = (e: Event) => {
      if ((e.target as Element | null)?.closest?.("[data-play]")) return;
      tryPlay();
    };

    const disarm = () => unlockEvents.forEach((type) => document.removeEventListener(type, onInteraction, true));
    onPlaying = () => {
      disarm();
      onPlaying = undefined;
    };

    const start = () => {
      unlockEvents.forEach((type) => document.addEventListener(type, onInteraction, true));
      tryPlay();
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
  }

  seek.addEventListener("pointerdown", () => (scrubbing = true));
  seek.addEventListener("input", () => {
    scrubbing = true;
    paint(Number(seek.value));
  });
  seek.addEventListener("change", async () => {
    const player = await getPlayer();
    player.seekTo(Number(seek.value), true);
    scrubbing = false;
    if (!root.matches(":hover") && !root.contains(document.activeElement)) closeSoon();
  });
  window.addEventListener("pointerup", () => {
    if (scrubbing) window.setTimeout(() => (scrubbing = false), 0);
  });
}
