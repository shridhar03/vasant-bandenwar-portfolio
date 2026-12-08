"use client";

import { theme } from "@/lib/store";

export type Theme = "light" | "dark";

export function currentTheme(): Theme {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

/** Sync the WebGL theme value with the attribute set by the head script. */
export function syncThemeStore(immediate = true) {
  theme.target = currentTheme() === "dark" ? 1 : 0;
  if (immediate) theme.dark = theme.target;
}

function apply(next: Theme) {
  document.documentElement.setAttribute("data-theme", next);
  theme.target = next === "dark" ? 1 : 0;
  try {
    localStorage.setItem("vb-theme", next);
  } catch {
    /* storage unavailable (private mode): the choice lasts for this page only */
  }
}

type VTDocument = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

/** Switch theme with an aperture/iris reveal from (x, y), or a 500ms crossfade fallback. */
export function switchTheme(x: number, y: number) {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  const doc = document as VTDocument;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (doc.startViewTransition && !reduced) {
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = doc.startViewTransition(() => apply(next));
    vt.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 500, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
    return;
  }
  const root = document.documentElement;
  root.classList.add("theme-fade");
  apply(next);
  window.setTimeout(() => root.classList.remove("theme-fade"), 520);
}
