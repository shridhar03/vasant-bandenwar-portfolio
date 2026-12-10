/**
 * Mutable, non-React state shared between the GSAP/Lenis scroll driver,
 * the WebGL scene and the HTML overlay. Mutating plain objects avoids
 * React re-renders on every scroll tick.
 */
export const scroll = {
  /** 0..1 progress through the portfolio (Scene 1 → footer), scrubbed by GSAP. */
  progress: 0,
  /** Raw Lenis velocity (px per frame-ish). */
  rawVelocity: 0,
  /** Smoothed, normalised velocity in -1..1. */
  velocity: 0,
  /** Kept at 1: Scene 1 cards now arrive from the hero carousel instead of flying in on load. */
  intro: 1,
};

export type HeroMedia = "pending" | "video" | "image";

/** Intro hero (time-based intro + the first ~120vh of scroll). */
export const hero = {
  /** 0..1 scroll progress of the hero → Scene 1 transition. */
  scroll: 0,
  /** 0..1 carousel build-in during the intro. */
  carouselIn: 0,
  /** 0..1 how far Shridhar has walked in (only used when no video is available). */
  walk: 0,
  /** Opacity of Shridhar during the intro. */
  appear: 0,
  /** Accumulated carousel rotation (radians). */
  rot: 0,
  /** What is drawn for Shridhar: the alpha video or the still cutout. */
  media: "pending" as HeroMedia,
  /** Set when the visitor skips or the intro finishes. */
  introDone: false,
};

/** Theme: `target` is 0 (light) or 1 (dark); `dark` eases toward it for WebGL uniforms. */
export const theme = {
  target: 0,
  dark: 0,
};

export const THEME_COLORS = {
  light: { bg: "#f1efea" },
  dark: { bg: "#0d0b0c" },
};
