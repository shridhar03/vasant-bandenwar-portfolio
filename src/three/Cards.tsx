"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { photos } from "@/lib/photos";
import { THEME_COLORS, hero, scroll, theme } from "@/lib/store";
import { KEYS, activeStep, locate, localProgress, weightOf } from "@/lib/sequence";
import { getPhotoTextures, makeCardGeometry, makeCardMaterial, makeTitleTexture } from "./cardMaterial";
import { LAYOUTS, flourish, heroAngle, makeState, resetState, rnd, staggerOrder, type Ctx, type SlotRect } from "./layouts";

const P = photos.length;
/** Second image for the stepped Reveal wipe (card 0 shows photo 0 → photo 14). */
const TEX2_OFFSET = 14;

const _tq = new THREE.Quaternion();
const _te = new THREE.Euler();
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function readSlots(canvas: HTMLElement, W: number, H: number) {
  const box = canvas.getBoundingClientRect();
  const toWorld = (el: Element): SlotRect => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - box.left;
    const cy = r.top + r.height / 2 - box.top;
    return { x: (cx / box.width - 0.5) * W, y: (0.5 - cy / box.height) * H, w: (r.width / box.width) * W };
  };
  const main = document.querySelector('[data-slot="main"]');
  return {
    main: main ? toWorld(main) : null,
    thumbs: Array.from(document.querySelectorAll('[data-slot="thumb"]')).map(toWorld),
    film: Array.from(document.querySelectorAll('[data-slot="film"]')).map(toWorld),
  };
}

export default function Cards({ n, mobile }: { n: number; mobile: boolean }) {
  const gl = useThree((s) => s.gl);
  const geometry = useMemo(makeCardGeometry, []);
  const titleTex = useMemo(makeTitleTexture, []);
  const textures = useMemo(() => getPhotoTextures(gl.capabilities.getMaxAnisotropy()), [gl]);

  // uniforms shared by every card (one object, many materials)
  const shared = useMemo(
    () => ({
      uRes: { value: new THREE.Vector2(1, 1) },
      uDark: { value: 0 },
      uBg: { value: new THREE.Color(THEME_COLORS.light.bg) },
      uFog: { value: 0 },
    }),
    []
  );
  const bgLight = useMemo(() => new THREE.Color(THEME_COLORS.light.bg), []);
  const bgDark = useMemo(() => new THREE.Color(THEME_COLORS.dark.bg), []);

  const meshes = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const mat = makeCardMaterial(textures.get(i), textures.get(i + TEX2_OFFSET), titleTex);
        Object.assign(mat.uniforms, shared);
        const m = new THREE.Mesh(geometry, mat);
        m.frustumCulled = false;
        return m;
      }),
    [n, geometry, textures, titleTex, shared]
  );

  // swap placeholder colours for real photos as they stream in
  useEffect(
    () =>
      textures.onUpdate((pi, tex) => {
        meshes.forEach((m, i) => {
          const u = (m.material as THREE.ShaderMaterial).uniforms;
          if (i % P === pi) u.uTex.value = tex;
          if ((i + TEX2_OFFSET) % P === pi) u.uTex2.value = tex;
        });
      }),
    [meshes, textures]
  );

  useEffect(
    () => () => {
      meshes.forEach((m) => (m.material as THREE.Material).dispose());
    },
    [meshes]
  );
  useEffect(
    () => () => {
      geometry.dispose();
      titleTex.dispose();
    },
    [geometry, titleTex]
  );

  const sim = useMemo(
    () => ({
      cur: meshes.map(() => makeState()),
      prev: meshes.map(() => new THREE.Vector3()),
      a: makeState(),
      b: makeState(),
      t: makeState(),
      first: true,
    }),
    [meshes]
  );

  const ctxA = useRef<Ctx>({} as Ctx);
  const ctxB = useRef<Ctx>({} as Ctx);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const { width: W, height: H } = state.viewport.getCurrentViewport(state.camera, [0, 0, 0]);
    const p = scroll.progress;
    const loc = locate(p);
    const ka = KEYS[loc.a];
    const kb = KEYS[loc.b];
    const needSlots = weightOf("panel", loc) > 0 || weightOf("deck", loc) > 0.5;
    const slots = needSlots
      ? readSlots(gl.domElement, W, H)
      : { main: null, thumbs: [] as SlotRect[], film: [] as SlotRect[] };
    // theme easing (~0.5s) and shared uniforms
    theme.dark += (theme.target - theme.dark) * (1 - Math.exp(-dt / 0.12));
    shared.uDark.value = theme.dark;
    shared.uBg.value.copy(bgLight).lerp(bgDark, theme.dark);
    shared.uFog.value = theme.dark * Math.min(1, weightOf("drum", loc) + weightOf("grid", loc));
    state.gl.getDrawingBufferSize(shared.uRes.value);

    // hero carousel: slow right-to-left spin (~45s a turn), faster with scroll velocity, stops as it breaks apart
    const hp = hero.scroll;
    const spin = 1 - Math.min(1, hp * 5);
    hero.rot += dt * ((Math.PI * 2) / 45) * (1 + Math.abs(scroll.velocity) * 2.5) * spin;

    const base = {
      t: state.clock.elapsedTime,
      W,
      H,
      mobile,
      n,
      step: activeStep(p),
      intro: scroll.intro,
      heroRot: -hero.rot,
      carouselIn: hero.carouselIn,
      slots,
    };
    Object.assign(ctxA.current, base, { local: localProgress(loc.a, p) });
    Object.assign(ctxB.current, base, { local: localProgress(loc.b, p) });

    const k = sim.first ? 1 : 1 - Math.pow(1 - 0.1, dt * 60); // weighted lerp (~0.1 per frame)
    const kFast = sim.first ? 1 : 1 - Math.pow(1 - 0.2, dt * 60);
    sim.first = false;
    const vel = scroll.velocity;
    const S = 0.6; // stagger spread across all cards

    const inHero = hp < 0.999;
    const heroT = Math.min(1, Math.max(0, (hp - 0.15) / 0.65));

    for (let i = 0; i < n; i++) {
      const A = sim.a;
      resetState(A);
      let T = A;
      let heroFade = 0;
      if (inHero) {
        // Hero carousel → Scene 1 floating cards (same meshes)
        LAYOUTS.hero(i, ctxA.current, A);
        A.p.x *= 1 + 0.3 * hp; // the cylinder's radius grows
        A.p.z += 1.8 * hp; // camera push-in (~15%)
        const B = sim.b;
        resetState(B);
        LAYOUTS.float(i, { ...ctxA.current, local: 0 }, B);
        const a = heroAngle(i, ctxA.current);
        const ord = a === Math.PI ? 0.5 + rnd(i, 51) * 0.5 : Math.abs(a) / Math.PI; // centre cards first
        const S = 0.7;
        const ti = easeInOut(clamp01(heroT * (1 + S) - ord * S));
        T = sim.t;
        T.p.lerpVectors(A.p, B.p, ti);
        T.q.slerpQuaternions(A.q, B.q, ti);
        T.s = A.s + (B.s - A.s) * ti;
        T.o = A.o + (B.o - A.o) * ti;
        T.w = A.w + (B.w - A.w) * ti;
        T.roll = 0;
        T.dissolve = 0;
        T.reveal = 0;
        T.mat = 0;
        T.title = 0;
        // tumble on all three axes while detaching
        const amt = Math.sin(Math.PI * ti);
        _tq.setFromEuler(_te.set(amt * (rnd(i, 52) - 0.5) * 3, amt * (rnd(i, 53) - 0.5) * 3, amt * (rnd(i, 54) - 0.5) * 2));
        T.q.multiply(_tq);
        T.p.z += amt * 2.5;
        heroFade = 1 - ti;
      } else {
      LAYOUTS[ka.id](i, ctxA.current, A);
      if (loc.a !== loc.b) {
        const B = sim.b;
        resetState(B);
        LAYOUTS[kb.id](i, ctxB.current, B);
        const ord = staggerOrder(ka.id, kb.id, i, n, mobile);
        const ti = easeInOut(clamp01(loc.t * (1 + S) - ord * S));
        T = sim.t;
        T.p.lerpVectors(A.p, B.p, ti);
        T.q.slerpQuaternions(A.q, B.q, ti);
        T.s = A.s + (B.s - A.s) * ti;
        T.o = A.o + (B.o - A.o) * ti;
        T.roll = A.roll + (B.roll - A.roll) * ti;
        T.dissolve = A.dissolve + (B.dissolve - A.dissolve) * ti;
        T.reveal = A.reveal + (B.reveal - A.reveal) * ti;
        T.mat = A.mat + (B.mat - A.mat) * ti;
        T.title = A.title + (B.title - A.title) * ti;
        flourish(kb.id, i, ctxB.current, Math.sin(Math.PI * ti), T.p, T.q);
        T.w = A.w + (B.w - A.w) * ti;
      }
      }

      const c = sim.cur[i];
      const prev = sim.prev[i];
      prev.copy(c.p);
      c.p.lerp(T.p, k);
      c.q.slerp(T.q, k);
      c.s += (T.s - c.s) * k;
      c.o += (T.o - c.o) * kFast;
      c.roll += (T.roll - c.roll) * kFast;
      c.dissolve += (T.dissolve - c.dissolve) * kFast;
      c.reveal += (T.reveal - c.reveal) * kFast;
      c.mat += (T.mat - c.mat) * kFast;
      c.title += (T.title - c.title) * kFast;
      c.w += (T.w - c.w) * k;

      const m = meshes[i];
      m.visible = c.o > 0.01 && c.s > 0.003;
      m.position.copy(c.p);
      m.quaternion.copy(c.q);
      m.scale.set(Math.max(c.s * c.w, 0.0001), Math.max(c.s, 0.0001), Math.max(c.s, 0.0001));

      const u = (m.material as THREE.ShaderMaterial).uniforms;
      u.uOpacity.value = clamp01(c.o);
      u.uRoll.value = c.roll;
      u.uDissolve.value = c.dissolve;
      u.uReveal.value = c.reveal;
      u.uMat.value = c.mat;
      u.uTitle.value = c.title;
      u.uW.value = c.w;
      u.uHeroFade.value = heroFade;
      u.uBend.value = THREE.MathUtils.clamp(vel * 0.22, -0.25, 0.25);

      // motion blur along the card's own screen motion + scroll direction
      const inv = 1 / Math.max(c.s, 0.05);
      const mx = THREE.MathUtils.clamp(-(c.p.x - prev.x) * inv * 0.9, -0.12, 0.12);
      const my = THREE.MathUtils.clamp(-(c.p.y - prev.y) * inv * 0.7 + vel * 0.05, -0.12, 0.12);
      (u.uVel.value as THREE.Vector2).set(mx, my);

      // depth-of-field style softening: near and far cards blur, mid-plane stays sharp
      u.uBlur.value = mobile ? 0 : Math.min(3.2, Math.max(0, (c.p.z - 1.2) * 0.9) + Math.max(0, (-c.p.z - 3) * 0.4));
    }
  });

  return (
    <group>
      {meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </group>
  );
}
