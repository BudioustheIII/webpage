export function initNav(): void {
  const nav = document.querySelector<HTMLElement>("[data-nav]")!;
  const hero = document.getElementById("top")!;
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>("[data-nav-link]"));

  new IntersectionObserver(([entry]) => nav.classList.toggle("is-solid", !entry!.isIntersecting), {
    rootMargin: "-80px 0px 0px 0px",
  }).observe(hero);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const link = links.find((l) => l.hash === `#${entry.target.id}`);
        if (entry.isIntersecting) link?.setAttribute("aria-current", "true");
        else link?.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-40% 0px -60% 0px" },
  );
  for (const link of links) {
    const target = document.getElementById(link.hash.slice(1));
    if (target) observer.observe(target);
  }
}
