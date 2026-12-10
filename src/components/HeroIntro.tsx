"use client";

import { useEffect, useRef } from "react";
import BookPill from "./BookPill";
import { asset } from "@/lib/asset";

/* ------------------------------------------------------------------ */
/* Preloader: "SHRIDHAR ⟋ CHAVAN". Sits under the canvas so Shridhar      */
/* walks in front of it.                                                 */
/* ------------------------------------------------------------------ */
export function Preloader() {
  return (
    <div className="js-preloader pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="flex items-center font-condensed text-[13px] font-semibold uppercase tracking-[0.32em] text-sub md:text-[15px]">
        <span className="js-pre-word js-intro-hide">Shridhar</span>
        <span className="js-pre-slot relative mx-1 inline-block h-[22px] w-0">
          <svg viewBox="0 0 38 22" className="js-pre-slash absolute left-1/2 top-1/2 h-[22px] w-[38px] -translate-x-1/2 -translate-y-1/2 opacity-0">
            {/* VB monogram: a grey parallelogram slash */}
            <polygon points="14,22 38,0 24,0 0,22" className="fill-[color:var(--sub)]" />
          </svg>
        </span>
        <span className="js-pre-word js-intro-hide">Chavan</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Signature: loads /media/signature.svg if supplied, else a placeholder */
/* ------------------------------------------------------------------ */
const PLACEHOLDER_SIGNATURE =
  "M4 34 C 10 14, 16 8, 18 20 C 20 30, 22 34, 26 18 C 28 10, 31 10, 30 22 C 29 32, 36 26, 40 20 C 43 16, 46 18, 44 24 C 42 30, 48 30, 52 22 C 55 16, 58 18, 57 24 C 56 30, 62 28, 66 20 C 68 16, 70 18, 70 24 C 70 30, 76 26, 80 18 C 84 10, 88 6, 86 18 C 84 30, 90 32, 104 26 C 118 20, 130 24, 150 22";

export function Signature({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    let cancelled = false;
    fetch(asset("/media/signature.svg"))
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((txt) => {
        if (cancelled || !ref.current || !txt.includes("<path")) return;
        const doc = new DOMParser().parseFromString(txt, "image/svg+xml");
        const src = doc.querySelector("svg");
        const paths = Array.from(doc.querySelectorAll("path"));
        if (!src || paths.length === 0) return;
        const svg = ref.current;
        const vb = src.getAttribute("viewBox");
        if (vb) svg.setAttribute("viewBox", vb);
        svg.querySelectorAll("path").forEach((p) => p.remove());
        paths.forEach((p) => {
          const np = document.createElementNS("http://www.w3.org/2000/svg", "path");
          np.setAttribute("d", p.getAttribute("d") || "");
          svg.appendChild(np);
        });
        svg.setAttribute("data-ready", "1");
        svg.dispatchEvent(new CustomEvent("signature-ready"));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 156 40" className={`js-sig signature ${className}`} role="img" aria-label="Shridhar Chavan's signature">
      <path d={PLACEHOLDER_SIGNATURE} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Hero text: over the canvas, overlapping Shridhar's torso slightly.      */
/* `.js-hx` wrappers exit on scroll; `.js-hi` inner parts reveal on load */
/* ------------------------------------------------------------------ */
const PARAGRAPH = (
  <>
    “I help couples and brands who care about their story capture{" "}
    <strong className="font-normal text-ink">honest, timeless and cinematic frames</strong>, not just another photo.”
  </>
);

export function HeroText() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* mobile: soft scrim so the text reads over Shridhar */}
      <div className="js-hero-scrim absolute inset-x-0 bottom-0 h-[52vh] bg-gradient-to-t from-paper via-paper/80 to-transparent md:hidden" />

      {/* desktop */}
      <div className="absolute left-[28vw] top-[57vh] hidden md:block">
        <div className="js-hx hero-blend">
          <p className="js-hi font-mono text-[11px] uppercase tracking-[0.22em] text-sub">Hi, I&apos;m Shridhar</p>
        </div>
        <h1 className="serif-display mt-3 text-[clamp(52px,5.3vw,82px)]">
          <span className="js-hx hero-blend block">
            <span className="js-hi block">Portrait &amp;</span>
          </span>
          <span className="js-hx hero-blend block">
            <span className="js-hi block">Wedding Photographer</span>
          </span>
        </h1>
        <div className="js-hx mt-6">
          <div className="js-hi pointer-events-auto inline-block">
            <BookPill />
          </div>
        </div>
      </div>
      <div className="absolute left-[50vw] top-[calc(57vh+clamp(52px,5.3vw,82px)*2+48px)] hidden w-[280px] md:block">
        <div className="js-hx hero-blend">
          <p className="js-hi font-serif text-[14px] leading-[1.35] text-sub">{PARAGRAPH}</p>
        </div>
        <div className="js-hx mt-3 text-ink">
          <Signature className="h-[34px] w-[132px]" />
        </div>
      </div>

      {/* mobile */}
      <div className="absolute inset-x-6 bottom-[6vh] flex flex-col items-center text-center md:hidden">
        <div className="js-hx">
          <p className="js-hi font-mono text-[10px] uppercase tracking-[0.22em] text-sub">Hi, I&apos;m Shridhar</p>
        </div>
        <p className="serif-display mt-2 text-[40px]" aria-hidden="true">
          <span className="js-hx block">
            <span className="js-hi block">Portrait &amp;</span>
          </span>
          <span className="js-hx block">
            <span className="js-hi block">Wedding Photographer</span>
          </span>
        </p>
        <div className="js-hx mt-4">
          <div className="js-hi pointer-events-auto">
            <BookPill />
          </div>
        </div>
        <div className="js-hx mt-4 max-w-[280px]">
          <p className="js-hi font-serif text-[13px] leading-[1.35] text-sub">{PARAGRAPH}</p>
        </div>
      </div>
    </div>
  );
}

/** Camera-flash exposure pop that hides the video → still swap. */
export function Flash() {
  return <div className="js-flash pointer-events-none fixed inset-0 z-[60] bg-white opacity-0" aria-hidden="true" />;
}
