"use client";

import { useEffect, useState } from "react";
import { currentTheme, switchTheme, syncThemeStore, type Theme } from "./theme";

/** Aperture icon toggle. */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<Theme | null>(null);

  useEffect(() => {
    syncThemeStore(true);
    setMode(currentTheme());
    const obs = new MutationObserver(() => setMode(currentTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    // follow the system setting live until the visitor makes a choice
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystem = () => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem("vb-theme");
      } catch {}
      if (saved) return;
      document.documentElement.setAttribute("data-theme", mq.matches ? "dark" : "light");
      syncThemeStore(false);
    };
    mq.addEventListener("change", onSystem);
    return () => {
      obs.disconnect();
      mq.removeEventListener("change", onSystem);
    };
  }, []);

  const label = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        switchTheme(r.left + r.width / 2, r.top + r.height / 2);
      }}
      className={`group relative flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 text-ink transition-colors hover:border-ink/50 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] transition-transform duration-500 group-hover:rotate-45" aria-hidden="true">
        <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            d="M12 2.8 L16.2 10.2"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            transform={`rotate(${a} 12 12)`}
          />
        ))}
        <circle cx="12" cy="12" r="3.1" className="fill-current transition-opacity" opacity={mode === "dark" ? 1 : 0} />
      </svg>
    </button>
  );
}
