import { initMusic } from "./music.ts";
import { initRain } from "./rain.ts";
import { initNav, initReveal, initTimeline } from "./scroll.ts";

initRain();
initMusic();
initNav();
initReveal();
initTimeline();

const toggle = document.querySelector<HTMLButtonElement>("[data-toggle]");
const drawer = document.querySelector<HTMLElement>("[data-drawer]");

if (toggle && drawer) {
  const setOpen = (open: boolean) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Show less" : "Show more about me");
    drawer.classList.toggle("is-open", open);
    drawer.inert = !open;
  };

  setOpen(false);
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
}

const tabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

const select = (tab: HTMLButtonElement) => {
  for (const t of tabs) {
    const selected = t === tab;
    t.setAttribute("aria-selected", String(selected));
    t.tabIndex = selected ? 0 : -1;
    const panel = document.getElementById(t.getAttribute("aria-controls") ?? "");
    if (panel) panel.hidden = !selected;
  }
};

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => select(tab));
  tab.addEventListener("keydown", (e) => {
    const next =
      e.key === "ArrowRight" ? tabs[(i + 1) % tabs.length]
      : e.key === "ArrowLeft" ? tabs[(i - 1 + tabs.length) % tabs.length]
      : e.key === "Home" ? tabs[0]
      : e.key === "End" ? tabs[tabs.length - 1]
      : undefined;
    if (!next) return;
    e.preventDefault();
    select(next);
    next.focus();
  });
});
