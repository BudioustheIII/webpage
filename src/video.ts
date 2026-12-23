export interface VideoControl {
  restart(): void;
}

/**
 * Loops between data-start and data-end. The poster behind the video is the frame at data-end,
 * so hiding the video there is invisible, and the opening shot can dissolve in over it.
 */
export function initVideo(): VideoControl {
  const video = document.querySelector<HTMLVideoElement>("[data-video]")!;
  const toggle = document.querySelector<HTMLButtonElement>("[data-video-toggle]")!;
  const start = Number(video.dataset.start);
  const end = Number(video.dataset.end);

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let wanted = !matchMedia("(prefers-reduced-motion: reduce)").matches && !connection?.saveData;
  let onScreen = true;
  let rewinding = false;

  const sync = () => {
    toggle.classList.toggle("is-on", wanted);
    toggle.setAttribute("aria-label", wanted ? "Pause background video" : "Play background video");
    if (wanted && onScreen) video.play().catch(() => undefined);
    else video.pause();
  };

  const rewind = () => {
    rewinding = true;
    video.classList.remove("is-visible");
    video.currentTime = start;
  };

  video.addEventListener("seeked", () => {
    if (!rewinding) return;
    rewinding = false;
    if (wanted) video.classList.add("is-visible");
    sync();
  });

  const watch = () => {
    if (!rewinding && video.currentTime >= end) rewind();
    if (!video.paused) requestAnimationFrame(watch);
  };
  video.addEventListener("play", () => {
    if (!rewinding) video.classList.add("is-visible");
    requestAnimationFrame(watch);
  });
  // rAF stops in background tabs; this catches a loop point missed there.
  video.addEventListener("ended", rewind);

  toggle.addEventListener("click", () => {
    wanted = !wanted;
    sync();
  });

  new IntersectionObserver(([entry]) => {
    onScreen = entry!.isIntersecting;
    sync();
  }).observe(video);

  const ready = () => {
    rewind();
    sync();
  };
  if (video.readyState >= 1) ready();
  else video.addEventListener("loadedmetadata", ready, { once: true });

  return {
    restart: () => {
      if (video.readyState >= 1) rewind();
    },
  };
}
