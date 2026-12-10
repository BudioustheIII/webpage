export function initNav(): void {
  const nav = document.querySelector<HTMLElement>("[data-nav]");
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));
  if (!nav) return;

  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const sections = links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter((el): el is HTMLElement => el !== null);
  if (!sections.length || !("IntersectionObserver" in window)) return;

  const visible = new Set<HTMLElement>();
  const setActive = () => {
    const active = sections.find((s) => visible.has(s));
    for (const link of links) {
      const on = active !== undefined && link.hash === `#${active.id}`;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    const current = links.find((l) => l.classList.contains("is-active"));
    const list = current?.closest("ul");
    if (current && list && list.scrollWidth > list.clientWidth) {
      list.scrollTo({ left: current.offsetLeft - list.clientWidth / 2 + current.clientWidth / 2, behavior: "smooth" });
    }
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target as HTMLElement);
        else visible.delete(e.target as HTMLElement);
      }
      setActive();
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  sections.forEach((s) => observer.observe(s));
}

export function initReveal(): void {
  const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
  const show = (el: Element) => el.classList.add("is-visible");

  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(show);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        show(e.target);
        observer.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  items.forEach((el) => observer.observe(el));
}

export function initTimeline(): void {
  const timeline = document.querySelector<HTMLElement>("[data-timeline]");
  if (!timeline) return;

  let queued = false;
  const update = () => {
    queued = false;
    const rect = timeline.getBoundingClientRect();
    const anchor = window.innerHeight * 0.6;
    const progress = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
    timeline.style.setProperty("--progress", progress.toFixed(4));
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
}
