"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { hero, scroll } from "@/lib/store";
import { photos } from "@/lib/photos";
import { ITEM, LIST_START, T } from "@/lib/sequence";
import { texturesReady } from "@/three/cardMaterial";
import Nav from "./Nav";
import Hero from "./Hero";
import StartText from "./StartText";
import GalleryList, { GridCaption } from "./GalleryList";
import Marquee from "./Marquee";
import { Panel, Steps } from "./HowItWorks";
import Footer from "./Footer";
import ReducedGallery from "./ReducedGallery";
import { Flash, HeroText, Preloader } from "./HeroIntro";
import { currentTheme, syncThemeStore } from "./theme";
import { asset } from "@/lib/asset";

const Scene = dynamic(() => import("@/three/Scene"), { ssr: false });

/** Intro hero → Scene 1 transition length, then the original portfolio. */
const HERO_VH = 120;
const PORTFOLIO_VH = 1000;
const HEIGHT_VH = HERO_VH + PORTFOLIO_VH;
const SCROLL_VH = PORTFOLIO_VH - 100;
/** Anchor targets inside the pinned sequence (portfolio progress → scroll offset). */
const ANCHORS = [
  { id: "about", p: 0.335 },
  { id: "work", p: 0.47 },
  { id: "journal", p: 0.845 },
  { id: "services", p: 0.95 },
];

type Mode = { reduced: boolean; mobile: boolean };

const isSafari = () => /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

function loadImage(src: string) {
  return new Promise<boolean>((res) => {
    const im = new Image();
    im.onload = () => res(true);
    im.onerror = () => res(false);
    im.src = src;
  });
}

export default function Experience() {
  const [mode, setMode] = useState<Mode | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // decide reduced-motion / mobile on the client
  useEffect(() => {
    syncThemeStore(true);
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setMode({ reduced: rm.matches, mobile: mq.matches });
    update();
    rm.addEventListener("change", update);
    mq.addEventListener("change", update);
    return () => {
      rm.removeEventListener("change", update);
      mq.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!mode || mode.reduced) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => {
      lenis.raf(time * 1000);
      const target = Math.max(-1, Math.min(1, lenis.velocity / 45));
      scroll.velocity += (target - scroll.velocity) * 0.12;
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const video = document.getElementById("vasant-video") as HTMLVideoElement | null;
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      /* ---------------------------------------------------------- */
      /* 1. Intro hero (time-based, plays once on load)              */
      /* ---------------------------------------------------------- */
      let seen = false;
      try {
        seen = sessionStorage.getItem("vb-intro") === "1";
      } catch {}
      const startedScrolled = window.scrollY > 10;

      // media: alpha video (VP9 for Chrome/Firefox, HEVC for Safari) + still cutout
      const suffix = mode.mobile ? "-mobile" : "";
      const cutoutOk = loadImage(asset(mode.mobile ? "/media/vasant-cutout-mobile.png" : "/media/vasant-cutout.png"));
      const videoOk = new Promise<boolean>((res) => {
        if (!video || seen || startedScrolled) return res(false);
        const done = (ok: boolean) => res(ok);
        video.addEventListener("loadeddata", () => done(true), { once: true });
        video.addEventListener("error", () => done(false), { once: true });
        video.src = asset(isSafari() ? `/media/vasant-walk${suffix}.mov` : `/media/vasant-walk${suffix}.webm`);
        video.load();
        window.setTimeout(() => done(false), 2500);
      });

      const peak = currentTheme() === "dark" ? 0.35 : 0.2;
      gsap.set(".js-sig path", {
        strokeDasharray: (_i: number, el: SVGPathElement) => el.getTotalLength(),
        strokeDashoffset: (_i: number, el: SVGPathElement) => el.getTotalLength(),
      });

      const pre = gsap.fromTo(
        ".js-pre-word",
        { opacity: 0, filter: "blur(8px)" },
        { opacity: 1, filter: "blur(0px)", duration: 0.5, stagger: 0.06, ease: "power2.out" }
      );

      let useVideo = false;
      const startMedia = () => {
        if (useVideo && video) {
          hero.media = "video";
          video.currentTime = 0;
          video.play().catch(() => {
            hero.media = "image";
          });
        } else {
          hero.media = "image";
        }
      };
      const freeze = () => {
        if (video && !video.paused) video.pause();
        cutoutOk.then((ok) => {
          if (ok || !useVideo) hero.media = "image";
        });
      };

      const intro = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
      intro
        // 0.5–1.0s: the slash sweeps in from the upper right and settles between the words
        .fromTo(
          ".js-pre-slash",
          { x: "32vw", y: "-38vh", scale: 6, rotate: -10, opacity: 0 },
          { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
          0
        )
        .fromTo(".js-pre-slot", { width: 0 }, { width: 38, duration: 0.5, ease: "power3.out" }, 0)
        .call(startMedia, [], 0)
        // Vasant enters: the alpha video carries the walk; without it the still drifts in
        .to(hero, { appear: 1, duration: 0.5, ease: "power1.out" }, 0)
        .to(hero, { walk: 1, duration: 3.4, ease: "power2.out" }, 0)
        // 1.0–2.2s: the logo fades as his body covers it
        .to(".js-preloader", { opacity: 0, duration: 1.0, ease: "power1.in" }, 0.7)
        // 4.5s: freeze on the final pose; a flash hides the video → still swap
        .call(freeze, [], 4.0)
        .fromTo(".js-flash", { opacity: 0 }, { opacity: peak, duration: 0.04, ease: "none" }, 4.0)
        .to(".js-flash", { opacity: 0, duration: 0.12, ease: "power1.out" }, 4.06)
        // 4.9–5.4s: nav fades down column by column
        .fromTo(".js-nav-col", { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }, 4.4)
        // 5.2–6.2s: the carousel builds behind Vasant
        .to(hero, { carouselIn: 1, duration: 1.0, ease: "power2.out" }, 4.7)
        // 5.7–6.8s: hero text and signature
        .fromTo(
          ".js-hi",
          { opacity: 0, filter: "blur(10px)", y: 24 },
          { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.8, stagger: 0.12, ease: "power3.out" },
          5.2
        )
        .to(".js-sig path", { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" }, 5.6);

      // a supplied /media/signature.svg replaces the placeholder paths: draw those instead
      const onSignature = (e: Event) => {
        const paths = (e.currentTarget as SVGSVGElement).querySelectorAll("path");
        const len = (_i: number, el: SVGPathElement) => el.getTotalLength();
        if (finished) {
          gsap.fromTo(paths, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" });
        } else {
          gsap.set(paths, { strokeDasharray: len, strokeDashoffset: len });
          intro.to(paths, { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" }, 5.6);
        }
      };
      document.querySelectorAll(".js-sig").forEach((el) => {
        el.addEventListener("signature-ready", onSignature);
        cleanups.push(() => el.removeEventListener("signature-ready", onSignature));
        if (el.getAttribute("data-ready")) window.setTimeout(() => el.dispatchEvent(new CustomEvent("signature-ready")), 0);
      });

      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        hero.introDone = true;
        lenis.start();
        removeSkip();
        try {
          sessionStorage.setItem("vb-intro", "1");
        } catch {}
        ScrollTrigger.refresh();
      };
      intro.eventCallback("onComplete", finish);

      // any scroll, click or key press skips to the final state
      const skip = () => {
        pre.progress(1);
        intro.progress(1);
        freeze();
        finish();
      };
      const skipEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
      const removeSkip = () => skipEvents.forEach((e) => window.removeEventListener(e, skip));
      cleanups.push(removeSkip);

      if (startedScrolled) {
        // reloaded mid-page: no intro
        skip();
      } else {
        lenis.stop();
        skipEvents.forEach((e) => window.addEventListener(e, skip, { passive: true }));
        if (seen) intro.timeScale(3.2); // repeat visit in this session: ~2s version
        const gate = Promise.race([
          Promise.all([videoOk, cutoutOk, texturesReady(6)]).then(([v]) => v),
          new Promise<boolean>((r) => window.setTimeout(() => r(false), 2500)),
        ]);
        let gated = false;
        gate.then((v) => {
          if (gated || finished) return;
          gated = true;
          useVideo = v;
          window.setTimeout(() => !finished && intro.play(), seen ? 150 : 500);
        });
      }

      /* ---------------------------------------------------------- */
      /* 2. Hero → Scene 1 (scroll-scrubbed, first 120vh)            */
      /* ---------------------------------------------------------- */
      const htl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: "#experience",
          start: "top top",
          end: () => `+=${window.innerHeight * (HERO_VH / 100)}`,
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
      htl.fromTo(hero, { scroll: 0 }, { scroll: 1, duration: 1 }, 0);
      htl.to(".js-hx", { y: -30, opacity: 0, filter: "blur(8px)", duration: 0.13, stagger: 0.02, ease: "power1.in" }, 0);
      htl.to(".js-hero-scrim", { opacity: 0, duration: 0.2 }, 0);
      htl.fromTo(
        ".js-hero-word",
        { opacity: 0, filter: "blur(10px)", y: 24 },
        { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.25, stagger: 0.03, ease: "power2.out" },
        0.6
      );

      /* ---------------------------------------------------------- */
      /* 3. The original portfolio timeline, shifted by the hero     */
      /* ---------------------------------------------------------- */
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: "#experience",
          start: () => window.innerHeight * (HERO_VH / 100),
          end: "bottom bottom",
          scrub: 1.2,
          invalidateOnRefresh: true,
        },
      });
      tl.fromTo(scroll, { progress: 0 }, { progress: 1, duration: 1 }, 0);

      const reveal = (t: gsap.TweenTarget, at: number, dur = 0.025, stagger = 0.004) =>
        tl.fromTo(
          t,
          { opacity: 0, filter: "blur(8px)", y: 20 },
          { opacity: 1, filter: "blur(0px)", y: 0, duration: dur, stagger, ease: "power2.out" },
          at
        );
      const hide = (t: gsap.TweenTarget, at: number, dur = 0.02) =>
        tl.to(t, { opacity: 0, filter: "blur(8px)", y: -16, duration: dur, ease: "power1.in" }, at);

      // Scene 1 → 2
      tl.to(".js-hero", { opacity: 0, filter: "blur(14px)", y: -30, duration: T.heroOut[1] - T.heroOut[0] }, T.heroOut[0]);

      // Scene 4
      reveal(".js-start-word", T.startIn, 0.03, 0.005);
      reveal(".js-start-fade", T.startIn + 0.022, 0.02, 0.005);
      hide(".js-start", T.startOut);

      // Scene 6
      tl.fromTo(".js-list", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.005 }, T.listIn);
      reveal(".js-list-item", T.listIn, 0.02, 0.004);
      tl.fromTo(".js-list-inner", { y: "7vh" }, { y: "-7vh", duration: T.listOut[0] - T.listIn }, T.listIn);
      tl.to(".js-list-inner", { opacity: 0.35, duration: 0.012 }, T.listOut[0]);
      tl.to(".js-list-inner", { opacity: 0, filter: "blur(8px)", duration: 0.018 }, T.listOut[0] + 0.012);
      tl.fromTo(".js-caption-bar", { width: "0%" }, { width: "100%", duration: ITEM }, LIST_START + ITEM * 2);

      // Scene 7
      tl.fromTo(".js-marquee", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01 }, T.marquee[0]);
      tl.fromTo(
        ".js-marquee-track",
        { x: () => window.innerWidth * 0.9 },
        {
          x: () => -(document.querySelector(".js-marquee-track") as HTMLElement).scrollWidth + window.innerWidth * 0.1,
          duration: T.marquee[1] - T.marquee[0],
        },
        T.marquee[0]
      );
      tl.to(".js-marquee", { autoAlpha: 0, duration: 0.01 }, T.marquee[1] - 0.01);

      // Scene 8
      tl.fromTo(
        ".js-panel",
        { y: () => window.innerHeight * 1.05, autoAlpha: 1 },
        { y: 0, autoAlpha: 1, duration: T.panelIn[1] - T.panelIn[0], ease: "power2.out" },
        T.panelIn[0]
      );
      tl.fromTo(".js-steps", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.005 }, T.steps[0] - 0.012);
      reveal(".js-step-kicker", T.steps[0] - 0.012, 0.012);
      gsap.utils.toArray<HTMLElement>(".js-step").forEach((el, i) => reveal(el, T.steps[i], 0.014));
    }, root);

    // re-measure once textures/fonts settle
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 600);

    return () => {
      window.clearTimeout(refresh);
      cleanups.forEach((f) => f());
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      video?.pause();
    };
  }, [mode]);

  if (mode?.reduced) {
    return (
      <>
        <Nav />
        <ReducedGallery />
        <Footer />
      </>
    );
  }

  return (
    <div ref={root} id="top">
      <Nav intro />
      <Flash />
      {/* walk-in video with alpha; drawn inside the 3D scene as a texture */}
      <video
        id="vasant-video"
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 h-px w-px opacity-0"
      />
      <main>
        <section id="experience" aria-label="Vasant Bandenwar portfolio" className="relative" style={{ height: `${HEIGHT_VH}vh` }}>
          {ANCHORS.map((a) => (
            <span key={a.id} id={a.id} className="absolute left-0 h-px w-px" style={{ top: `${HERO_VH + a.p * SCROLL_VH}vh` }} />
          ))}
          <div className="sticky top-0 h-screen w-full overflow-hidden">
            {/* under the canvas */}
            <div className="absolute inset-0 z-0">
              <Preloader />
              <Hero />
              <Marquee />
              <Panel />
            </div>
            {/* the single WebGL canvas: hero carousel, Vasant, and every portfolio card */}
            <div className="absolute inset-0 z-10">{mode && <Scene key={mode.mobile ? "m" : "d"} mobile={mode.mobile} />}</div>
            {/* over the canvas */}
            <div className="pointer-events-none absolute inset-0 z-20">
              <HeroText />
              <StartText />
              <GalleryList />
              <GridCaption />
              <Steps />
            </div>
          </div>
          {/* accessible description of the imagery shown in WebGL */}
          <div className="sr-only">
            <p>Vasant Bandenwar, photographer</p>
            <ul>
              {photos.map((p) => (
                <li key={p.src}>
                  {p.category}: {p.alt}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
