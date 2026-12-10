# Shridhar Chavan — Photographer (portfolio)

A single, scroll-driven WebGL experience. It opens with a cinematic intro (Shridhar walks in, a
curved photo carousel builds behind him), then the carousel breaks apart into the floating cards of
the portfolio with no cut, and the cards morph through floating cards → drum → tilted grid → "Start with the best frames" → ribbon → 7 gallery layouts
(Carousel, Ring, Grid, Roll, Field, Reveal, Trail) → fanned deck + marquee → dark client-gallery
panel with 3 steps → footer.

Stack: Next.js 16 (App Router) + TypeScript, three.js via @react-three/fiber + drei,
GSAP ScrollTrigger (one master scrubbed timeline), Lenis smooth scroll,
@react-three/postprocessing (velocity-driven chromatic aberration), Tailwind CSS v4, Geist font.

## Run it

Requires **Node.js 22.12 or newer** (or 20.19+). Older versions (e.g. 21.x) fail with an HTTP 500 "require() of ES Module" error from Tailwind.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build (static export into `out/`):

```bash
npm run build
npx serve out
```

## Deploy (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the static export with the
repo's base path and publishes it to GitHub Pages. Files in `public/` must be referenced through
`asset()` from `src/lib/asset.ts` so they resolve under the `/<repo>/` sub-path.

## Add Shridhar's media (placeholders are in place)

Put these files in **`public/media/`** (same names):

| File | What |
| --- | --- |
| `vasant-walk.webm` | 4–5s walk-in, VP9 **with alpha** (Chrome, Firefox, Edge) |
| `vasant-walk.mov` | same clip, HEVC **with alpha** (Safari) |
| `vasant-walk-mobile.webm` / `.mov` | vertical 9:16 versions |
| `vasant-cutout.png` | last frame as a transparent PNG (same framing as the video). **Replace the grey placeholder.** |
| `vasant-cutout-mobile.png` | last frame of the mobile video. **Replace the grey placeholder.** |
| `signature.svg` | signature as SVG paths; it is drawn as a stroke (fill is ignored) |

Until the videos exist, the cutout drifts in from the left instead. If a video can't be played, the site falls back to the cutout automatically.

## Light / Dark mode

The toggle (aperture icon) sits next to "Book a shoot". The default follows the system setting; the
choice is saved in the browser. Colours live as CSS variables at the top of `app/globals.css`.

## Swap in Shridhar's real photos

All images are listed in **`src/lib/photos.ts`**. They are free Unsplash placeholders.
Put your own files in `public/photos/` (portrait 3:4, WebP, ~720–1024px on the long side)
and change each entry's `src` to e.g. `"/photos/portrait-01.webp"`, plus its `alt` text,
`category` and dominant `color` (shown while the image loads).

Card 0 is the hero image in several layouts (Ring centre, Grid, Reveal cover), so put the
strongest portrait first.

## Placeholder details to replace

- Email `hello@shridharchavan.com`, phone `+91 98765 43210`, Instagram `@shridharchavan.photo`,
  studio `Mumbai, India`: `src/components/Footer.tsx`; "Based in Mumbai, India" and
  "2026 dates open" in the nav: `src/components/Nav.tsx`
- Client-gallery mock-up copy ("Mehta wedding — 248 photos"): `src/components/HowItWorks.tsx`
- "Client login" and "Book a shoot" currently link to the contact section.

## Where things live

| What | File |
| --- | --- |
| Intro hero timeline, hero → Scene 1 scroll, portfolio timeline | `src/components/Experience.tsx` |
| Preloader, hero text, signature, flash | `src/components/HeroIntro.tsx` |
| Shridhar inside the 3D scene (video/cutout plane) | `src/three/VasantPlane.tsx` |
| Nav, theme toggle | `src/components/Nav.tsx`, `src/components/ThemeToggle.tsx`, `src/components/theme.ts` |
| Scroll timing for every scene (fractions of the pinned scroll) | `src/lib/sequence.ts` |
| Lenis + GSAP master timeline, HTML reveals, page structure | `src/components/Experience.tsx` |
| Card formations (float, drum, grid, carousel, ring, …, panel) | `src/three/layouts.ts` |
| Morphing, stagger, weighted lerp, per-card motion blur | `src/three/Cards.tsx` |
| Card shader (paper roll, pixel dissolve, blocky reveal, mat, blur) | `src/three/cardMaterial.ts` |
| Pixel-fragment particles for the Field layout | `src/three/FieldParticles.tsx` |
| Velocity-driven RGB split | `src/three/Effects.tsx` |

## Notes

- Total scroll height is 1120vh: 120vh for the hero transition + 1000vh for the portfolio.
- The intro locks scroll for up to ~6.5s; any scroll, click or key press skips it. Repeat visits in the same browser session get a ~2s version.
- Motion blur and depth-of-field softening are done per card inside the card shader
  (driven by each card's own movement and depth). This keeps the canvas transparent so the
  hero headline, marquee and dark panel can sit behind the cards, and it is cheaper than a
  full-screen DOF pass. Mobile turns the depth softening off.
- Mobile (< 768px) uses 30 cards instead of 72 and stacks the gallery list above the demo.
- `prefers-reduced-motion: reduce` replaces the 3D sequence with a static masonry gallery.
