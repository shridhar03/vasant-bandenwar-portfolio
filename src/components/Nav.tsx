"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { hero } from "@/lib/store";
import BookPill from "./BookPill";
import ThemeToggle from "./ThemeToggle";

const MENU = [
  { href: "#about", label: "About" },
  { href: "#work", label: "Work" },
  { href: "#journal", label: "Journal" },
  { href: "#contact", label: "Contact" },
];

/**
 * Fixed, transparent 5-column nav. `intro` hides the columns until the hero intro
 * fades them down; after the hero it shrinks to a compact bar.
 */
export default function Nav({ intro = false }: { intro?: boolean }) {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    let last = false;
    const tick = () => {
      const c = hero.scroll > 0.55;
      if (c !== last) {
        last = c;
        setCompact(c);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  const col = intro ? "js-nav-col js-intro-hide" : "";
  const fold = `transition-all duration-500 ${compact ? "pointer-events-none -translate-y-2 opacity-0" : ""}`;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav
        aria-label="Main"
        className={`grid grid-cols-[1fr_auto] items-start gap-x-6 px-5 transition-[padding] duration-500 md:grid-cols-[1.3fr_1fr_1fr_1fr_auto] md:px-8 ${
          compact ? "py-3" : "py-5"
        }`}
      >
        <div className={col}>
          <a href="#top" className={`font-serif leading-none tracking-tight transition-[font-size] duration-500 ${compact ? "text-[18px]" : "text-[21px]"}`}>
            Shridhar C.
          </a>
        </div>
        <div className={`hidden text-[11.5px] leading-[1.35] md:block ${col}`}>
          <div className={fold}>
            <p className="text-sub">Available for shoots</p>
            <p>2026 dates open</p>
          </div>
        </div>
        <div className={`hidden text-[11.5px] leading-[1.35] md:block ${col}`}>
          <div className={fold}>
            <p className="text-sub">Based in</p>
            <p>Mumbai, India</p>
          </div>
        </div>
        <div className={`hidden text-[11.5px] leading-[1.35] md:block ${col}`}>
          <ul className={fold}>
            {MENU.map((m) => (
              <li key={m.href}>
                <a href={m.href} className="transition-opacity hover:opacity-60">
                  {m.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={`flex items-center gap-2.5 justify-self-end ${col}`}>
          <BookPill small />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
