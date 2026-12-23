const KEY = "bud:entered";

/** Shows the entrance on a first visit (or a replay). `onEnter` runs inside the visitor's click. */
export function initEntrance(onEnter: (withMusic: boolean) => void): { gated: boolean } {
  const html = document.documentElement;
  const gate = document.querySelector<HTMLElement>("[data-gate]")!;
  const page = document.querySelector<HTMLElement>("[data-page]")!;
  const gated = html.classList.contains("is-gated");

  const finish = () => {
    html.classList.remove("is-gated", "is-entering");
  };

  gate.querySelectorAll<HTMLButtonElement>("[data-enter]").forEach((button) =>
    button.addEventListener("click", () => {
      if (html.classList.contains("is-entering")) return;
      try {
        localStorage.setItem(KEY, "1");
      } catch {
        // Private mode: the entrance shows again next time.
      }
      page.inert = false;
      html.classList.add("is-entering");
      onEnter(button.dataset.enter === "music");
      window.setTimeout(finish, 3000);
    }),
  );

  document.querySelector("[data-replay]")!.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    page.inert = true;
    html.classList.add("is-gated");
    gate.querySelector<HTMLButtonElement>("[data-enter]")!.focus({ focusVisible: false } as FocusOptions);
  });

  page.inert = gated;
  return { gated };
}
