import * as THREE from "three";
import type { LayoutId } from "@/lib/sequence";

export interface CardState {
  p: THREE.Vector3;
  q: THREE.Quaternion;
  /** world width of the card (height = s * 4/3) */
  s: number;
  o: number;
  roll: number;
  dissolve: number;
  reveal: number;
  mat: number;
  title: number;
  /** width multiplier: 1 = portrait 3:4, >1 = wider (landscape) card, centre-cropped */
  w: number;
}

export const makeState = (): CardState => ({
  p: new THREE.Vector3(),
  q: new THREE.Quaternion(),
  s: 1,
  o: 1,
  roll: 0,
  dissolve: 0,
  reveal: 0,
  mat: 0,
  title: 0,
  w: 1,
});

export function resetState(c: CardState) {
  c.p.set(0, 0, 0);
  c.q.identity();
  c.s = 1;
  c.o = 1;
  c.roll = 0;
  c.dissolve = 0;
  c.reveal = 0;
  c.mat = 0;
  c.title = 0;
  c.w = 1;
}

export interface SlotRect {
  /** world-space centre and width at z = 0 */
  x: number;
  y: number;
  w: number;
}

export interface Ctx {
  t: number;
  W: number;
  H: number;
  mobile: boolean;
  n: number;
  local: number;
  step: number;
  intro: number;
  /** hero carousel rotation (radians) and 0..1 build-in */
  heroRot: number;
  carouselIn: number;
  slots: { main: SlotRect | null; thumbs: SlotRect[]; film: SlotRect[] };
}

export const ASPECT = 4 / 3;

export const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const _e = new THREE.Euler();
const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _v = new THREE.Vector3();

const setRot = (q: THREE.Quaternion, x: number, y: number, z: number, order: THREE.EulerOrder = "XYZ") =>
  q.setFromEuler(_e.set(x, y, z, order));

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** Size unit: viewport height on desktop, narrower screens are width-limited. */
export const unit = (c: Ctx) => Math.min(c.H, c.W * 0.9);

/** Where the right-hand demo lives (Scene 6). */
export const demo = (c: Ctx) =>
  c.mobile ? { x: 0, y: -c.H * 0.17, k: 0.95 } : { x: c.W * 0.22, y: -c.H * 0.02, k: 1 };

/** Unused cards shrink away into the distance (no translucent ghosts). */
function hide(o: CardState, x: number, y: number, z = -2) {
  o.p.set(x, y, z - 2);
  o.s = 0;
  o.o = 1;
}

/* ------------------------------------------------------------------ */
/* Intro hero: concave cylindrical band seen from the inside            */
/* ------------------------------------------------------------------ */
const HERO_R = 10; // cylinder radius (world units)
const HERO_ZC = 6; // cylinder axis sits between the camera (z = 12) and the band
const LANDSCAPE_W = 1.6;
const heroCache = new Map<string, { k: number; s: number; ang: number[]; w: number[] }>();

/** Arc positions for the hero band: mixed portrait/landscape widths, small gaps, filling the ring. */
export function heroArc(mobile: boolean, n: number) {
  const key = `${mobile}-${n}`;
  const hit = heroCache.get(key);
  if (hit) return hit;
  const k = Math.min(n, mobile ? 26 : 34);
  const w = Array.from({ length: k }, (_, i) => (i % 3 === 1 ? LANDSCAPE_W : 1));
  const gap = 0.16;
  const circumference = Math.PI * 2 * HERO_R;
  const sumW = w.reduce((a, b) => a + b, 0);
  const s = (circumference - gap * k) / sumW; // base card width so the band closes the ring
  const ang: number[] = [];
  let acc = 0;
  for (let i = 0; i < k; i++) {
    const width = s * w[i];
    ang.push((acc + width / 2) / HERO_R);
    acc += width + gap;
  }
  const out = { k, s, ang, w };
  heroCache.set(key, out);
  return out;
}

/** Angle of a hero card relative to the front of the band (-PI..PI). */
export function heroAngle(i: number, c: Ctx) {
  const arc = heroArc(c.mobile, c.n);
  if (i >= arc.k) return Math.PI;
  const a = arc.ang[i] + c.heroRot;
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function hero(i: number, c: Ctx, o: CardState) {
  const arc = heroArc(c.mobile, c.n);
  if (i >= arc.k) {
    // spare cards wait deep behind the band and join Scene 1 during the transition
    o.p.set((rnd(i, 41) - 0.5) * c.W * 1.6, (rnd(i, 42) - 0.2) * c.H, -14);
    o.s = 0;
    return;
  }
  const a = heroAngle(i, c);
  const y = c.H * (c.mobile ? 0.3 : 0.26);
  // build-in: cards slide in from the far left / right edges and lock into the curve
  const order = Math.abs(a) / Math.PI;
  const kIn = clamp01(c.carouselIn * 1.5 - order * 0.5);
  const e = 1 - Math.pow(1 - kIn, 3);
  const side = a >= 0 ? 1 : -1;
  const aa = a + side * (1 - e) * 0.9;
  o.p.set(Math.sin(aa) * HERO_R, y, HERO_ZC - Math.cos(aa) * HERO_R);
  setRot(o.q, 0, -aa, 0);
  o.s = arc.s * (0.35 + 0.65 * e) * (kIn > 0 ? 1 : 0);
  o.w = arc.w[i];
}

/* ------------------------------------------------------------------ */
/* Scene 1: floating cards                                              */
/* ------------------------------------------------------------------ */
function float(i: number, c: Ctx, o: CardState) {
  const { W, H, t } = c;
  const r1 = rnd(i, 1), r2 = rnd(i, 2), r3 = rnd(i, 3), r4 = rnd(i, 4), r5 = rnd(i, 5), r6 = rnd(i, 6);
  const z = -7 + r3 * 10.5; // -7 .. 3.5
  const depthScale = 1 + Math.max(0, -z) * 0.11; // spread far cards wider so they still fill the frame
  let x = (r1 - 0.5) * W * 1.15 * depthScale + Math.sin(t * 0.21 + r4 * 6.28) * 0.35;
  let y = (r2 - 0.5) * H * 1.1 * depthScale + Math.cos(t * 0.17 + r5 * 6.28) * 0.3;
  // keep a few cards from sitting dead-centre on top of the headline blocks
  if (Math.abs(y) < H * 0.08 && z > 1) y += Math.sign(y || 1) * H * 0.12;
  const spin = 0.25 + r6 * 0.35;
  setRot(o.q, r4 * 6.28 + t * spin * (r5 > 0.5 ? 1 : -1), r5 * 6.28 + t * spin * 0.8, r6 * 6.28 + t * spin * 0.5);
  // fly-in from depth on load
  const intro = clamp01(c.intro * 1.7 - r3 * 0.7);
  const e = 1 - Math.pow(1 - intro, 3);
  // scroll drift: cards slowly pull toward the centre as the hero ends
  const pull = smooth(0.4, 1, c.local) * 0.25;
  x *= 1 - pull;
  y *= 1 - pull;
  o.p.set(x, y, z - (1 - e) * 30);
  o.s = c.H * (0.085 + r1 * 0.05) * (c.mobile ? 0.85 : 1);
  o.o = smooth(0, 0.35, intro);
}

/* ------------------------------------------------------------------ */
/* Scene 2: cylindrical drum                                            */
/* ------------------------------------------------------------------ */
function drum(i: number, c: Ctx, o: CardState) {
  const U = unit(c);
  const R = U * 0.27;
  const spin = c.local * Math.PI * 2.4 + c.t * 0.15;
  const a = (i / c.n) * Math.PI * 2 + spin;
  _v.set(Math.sin(a) * R, (rnd(i, 7) - 0.5) * U * 0.02, Math.cos(a) * R);
  // seen slightly from above
  const tilt = 0.32;
  setRot(_q, tilt, 0, 0.05);
  _v.applyQuaternion(_q);
  const cx = c.mobile ? 0 : c.W * 0.08;
  o.p.set(cx + _v.x, -c.H * 0.03 + _v.y, _v.z);
  setRot(_q2, 0, a + Math.PI / 2, 0);
  o.q.copy(_q).multiply(_q2);
  o.s = U * 0.19;
}

/* ------------------------------------------------------------------ */
/* Scenes 3–4: tilted perspective grid                                  */
/* ------------------------------------------------------------------ */
export const gridDims = (n: number, mobile: boolean) => {
  const cols = mobile ? 5 : 10;
  return { cols, rows: Math.ceil(n / cols) };
};

function grid(i: number, c: Ctx, o: CardState) {
  const { cols, rows } = gridDims(c.n, c.mobile);
  const col = i % cols;
  const row = Math.floor(i / cols);
  const s = c.mobile ? c.H * 0.085 : c.H * 0.112;
  const cw = s * 1.1;
  const ch = s * ASPECT * 1.07;
  _v.set((col - (cols - 1) / 2) * cw, ((rows - 1) / 2 - row) * ch, 0);
  // gentle drift along the table while the grid holds
  _v.y += (c.local - 0.5) * ch * 0.8;
  setRot(_q, -0.8, 0, -0.44, "XYZ"); // tilt back ~46deg, rotate -25deg in-plane
  _v.applyQuaternion(_q);
  const cx = c.mobile ? 0 : -c.W * 0.3;
  const cy = c.mobile ? c.H * 0.2 : -c.H * 0.02;
  o.p.set(cx + _v.x, cy + _v.y, _v.z);
  setRot(_q2, 0, 0, (rnd(i, 8) - 0.5) * 0.05);
  o.q.copy(_q).multiply(_q2);
  o.s = s;
}

/* ------------------------------------------------------------------ */
/* Scene 6 layouts                                                      */
/* ------------------------------------------------------------------ */
function carousel(i: number, c: Ctx, o: CardState) {
  const d = demo(c);
  const U = unit(c) * d.k;
  const K = c.mobile ? 12 : 16;
  const span = c.mobile ? 2.4 : 2.5;
  const R = c.mobile ? c.W * 0.55 : c.W * 0.25;
  const rot = c.t * 0.035 + c.local * 0.55;
  const f = (((i / K + rot) % 1) + 1) % 1; // 0..1 around the band
  const a = (f - 0.5) * span;
  if (i >= K) {
    hide(o, d.x, d.y, -3);
    return;
  }
  // concave band: centre recedes, ends wrap toward the viewer
  _v.set(Math.sin(a) * R, 0, R - Math.cos(a) * R - R * 0.35);
  setRot(_q, 0.18, 0, -0.06);
  _v.applyQuaternion(_q);
  o.p.set(d.x + _v.x, d.y + _v.y, _v.z);
  setRot(_q2, 0, -a, 0);
  o.q.copy(_q).multiply(_q2);
  // cards grow in at one end of the band and shrink out at the other
  o.s = U * 0.13 * smooth(0, 0.07, f) * (1 - smooth(0.93, 1, f));
}

function ring(i: number, c: Ctx, o: CardState) {
  const d = demo(c);
  const U = unit(c) * d.k;
  const K1 = c.mobile ? 14 : 22;
  const K2 = c.mobile ? 8 : 12;
  const spinA = c.t * 0.12 + c.local * 1.4;
  if (i === 0) {
    o.p.set(d.x, d.y, 0.3);
    setRot(o.q, 0, 0, Math.sin(c.t * 0.5) * 0.04);
    o.s = U * 0.13;
    return;
  }
  let r: number, theta: number, s: number;
  if (i <= K1) {
    theta = ((i - 1) / K1) * Math.PI * 2 + spinA;
    r = U * 0.32;
    s = U * 0.085;
  } else if (i <= K1 + K2) {
    theta = ((i - 1 - K1) / K2) * Math.PI * 2 - spinA * 0.8 + 0.2;
    r = U * 0.19;
    s = U * 0.07;
  } else {
    hide(o, d.x, d.y, -2);
    return;
  }
  o.p.set(d.x + Math.cos(theta) * r, d.y + Math.sin(theta) * r, 0);
  setRot(o.q, 0, 0, theta - Math.PI / 2);
  o.s = s;
}

function stack(i: number, c: Ctx, o: CardState) {
  const d = demo(c);
  const U = unit(c) * d.k;
  if (i === 0) {
    o.p.set(d.x, d.y + 0.0, 0.8);
    o.q.identity();
    o.s = (c.mobile ? U * 0.62 : c.H * 0.86) / ASPECT;
    return;
  }
  const K = 13;
  if (i >= K) {
    hide(o, d.x, d.y, -3);
    return;
  }
  const k = i - 1;
  const col = k % 3;
  const row = Math.floor(k / 3);
  const s = U * (c.mobile ? 0.22 : 0.3);
  const h = s * ASPECT;
  const scrollY = c.local * h * 1.6;
  const x = d.x + (col - 1) * s * 1.55;
  const y = d.y + (0.8 - row) * h * 1.08 + scrollY - (col === 1 ? h * 0.5 : 0);
  o.p.set(x, y, -1.2 - col * 0.1);
  setRot(o.q, 0, (col - 1) * -0.12, 0);
  o.s = s;
}

function roll(i: number, c: Ctx, o: CardState) {
  const d = demo(c);
  const K = 4;
  if (i >= K) {
    hide(o, d.x, d.y, -3);
    return;
  }
  const h = c.mobile ? unit(c) * d.k * 0.62 : c.H * 0.8;
  o.p.set(d.x, d.y, 0.4 - i * 0.03);
  o.q.identity();
  o.s = h / ASPECT;
  const amt = i < K - 1 ? clamp01(c.local * (K - 0.6) - i) : 0;
  o.roll = amt;
  o.o = 1 - smooth(0.88, 1, amt);
}

function field(i: number, c: Ctx, o: CardState) {
  const d = demo(c);
  const U = unit(c) * d.k;
  const K = 10;
  if (i >= K) {
    hide(o, d.x, d.y, -3);
    return;
  }
  const a = rnd(i, 11) * Math.PI * 2;
  const r = rnd(i, 12) * U * 0.16;
  o.p.set(
    d.x + Math.cos(a) * r * 1.3 + Math.sin(c.t * 0.4 + i) * 0.04,
    d.y + Math.sin(a) * r + Math.cos(c.t * 0.35 + i) * 0.04,
    (rnd(i, 13) - 0.5) * 1.2
  );
  setRot(o.q, (rnd(i, 14) - 0.5) * 0.3, (rnd(i, 15) - 0.5) * 0.4, (rnd(i, 16) - 0.5) * 0.35);
  o.s = U * (0.1 + rnd(i, 17) * 0.05);
  // fragments break off and reassemble as you scroll
  const wave = Math.sin(c.local * Math.PI * 3 + i * 0.9) * 0.5 + 0.5;
  o.dissolve = smooth(0.05, 0.25, c.local) * (1 - smooth(0.8, 0.97, c.local)) * (0.25 + wave * 0.6);
}

function reveal(i: number, c: Ctx, o: CardState) {
  const d = demo(c);
  if (i === 0) {
    const h = c.mobile ? unit(c) * d.k * 0.66 : c.H * 0.82;
    o.p.set(d.x, d.y, 0.5);
    setRot(o.q, 0, -0.06 + Math.sin(c.t * 0.4) * 0.02, 0.01);
    o.s = h / ASPECT;
    o.mat = 1;
    o.title = smooth(0.1, 0.3, c.local);
    o.reveal = smooth(0.3, 0.75, c.local) * 1.05;
    return;
  }
  hide(o, d.x + (rnd(i, 3) - 0.5) * 2, d.y + (rnd(i, 4) - 0.5) * 2, -2.5);
}

function trail(i: number, c: Ctx, o: CardState) {
  const K = c.mobile ? 9 : 12;
  if (i >= K) {
    hide(o, c.W * 0.3, c.H * 0.2, -3);
    return;
  }
  const U = unit(c);
  const s = U * (c.mobile ? 0.2 : 0.17);
  const sx = c.mobile ? c.W * 0.25 : c.W * 0.34;
  const sy = c.mobile ? c.H * 0.02 : c.H * 0.5;
  const fall = c.local * c.H * 0.18;
  const lag = i * 0.35;
  o.p.set(
    sx - i * U * 0.03 + Math.sin(c.t * 1.2 - lag) * U * 0.025,
    sy - fall - i * U * (c.mobile ? 0.045 : 0.075) + Math.cos(c.t * 0.9 - lag) * U * 0.01,
    -0.5 + i * 0.06
  );
  setRot(o.q, 0.05, -0.25 + Math.sin(c.t * 0.8 - lag) * 0.08, -0.12 + Math.sin(c.t - lag) * 0.07);
  o.s = s;
}

/* ------------------------------------------------------------------ */
/* Scene 7: fanned deck                                                 */
/* ------------------------------------------------------------------ */
export const DECK = 14;
function deck(i: number, c: Ctx, o: CardState) {
  if (i >= DECK) {
    hide(o, 0, 0, -3);
    return;
  }
  const U = unit(c);
  const s = U * (c.mobile ? 0.3 : 0.24);
  const h = s * ASPECT;
  const shift = Math.floor(c.local * 7);
  const k = (i + shift) % DECK; // position in the deck (top card changes)
  const fan = 0.35 + 0.65 * (0.5 - 0.5 * Math.cos(c.local * Math.PI * 4));
  const ang = (k - (DECK - 1) / 2) * 0.055 * fan;
  const pivotY = -c.H * 0.03 - h * 0.55;
  o.p.set(-Math.sin(ang) * h * 0.9 + k * 0.01, pivotY + Math.cos(ang) * h * 0.9, k * 0.04);
  setRot(o.q, 0, -0.08, ang);
  o.s = s;
}

/* ------------------------------------------------------------------ */
/* Scene 8: cards land in the mock-up's slots                           */
/* ------------------------------------------------------------------ */
function panel(i: number, c: Ctx, o: CardState) {
  const { main, thumbs, film } = c.slots;
  o.q.identity();
  if (i < 3) {
    if (!main) return hide(o, -c.W * 0.15, 0, 0);
    const on = c.step < 0 ? i === 0 : i === c.step;
    o.p.set(main.x, main.y, 0.05 + (on ? 0.02 : 0));
    o.s = main.w;
    o.o = on ? 1 : 0;
    return;
  }
  if (i < 3 + thumbs.length) {
    const r = thumbs[i - 3];
    o.p.set(r.x, r.y, 0.02);
    o.s = r.w;
    return;
  }
  const j = i - 3 - thumbs.length;
  if (i < DECK && j < film.length) {
    const r = film[j];
    o.p.set(r.x, r.y, 0.02);
    o.s = r.w;
    return;
  }
  hide(o, 0, -c.H * 0.6, -2);
}

export const LAYOUTS: Record<LayoutId | "hero", (i: number, c: Ctx, o: CardState) => void> = {
  hero,
  float,
  drum,
  grid,
  carousel,
  ring,
  stack,
  roll,
  field,
  reveal,
  trail,
  deck,
  panel,
};

/** Order (0..1) in which cards start a given morph, for wave-like staggers. */
export function staggerOrder(from: LayoutId, to: LayoutId, i: number, n: number, mobile: boolean): number {
  if (to === "grid") {
    const { cols, rows } = gridDims(n, mobile);
    return ((i % cols) / cols + Math.floor(i / cols) / rows) / 2;
  }
  if (from === "grid") {
    const { rows } = gridDims(n, mobile);
    return Math.floor(i / gridDims(n, mobile).cols) / rows;
  }
  if (to === "drum") return rnd(i, 21);
  return i / n;
}

/** Extra arc a card takes mid-morph: lift toward the viewer, flips, scatter. */
export function flourish(to: LayoutId, i: number, c: Ctx, amt: number, pos: THREE.Vector3, q: THREE.Quaternion) {
  if (amt <= 0) return;
  const W = c.W, H = c.H;
  switch (to) {
    case "drum":
      pos.z += amt * 2.5;
      break;
    case "grid":
      pos.z += amt * 2.2;
      pos.y += amt * H * 0.08;
      q.multiply(setRot(_q, amt * 1.6, 0, 0));
      break;
    case "carousel":
      // peel up and fly to the upper right, then curve into the ribbon
      pos.x += amt * (W * 0.18 + (rnd(i, 31) - 0.5) * W * 0.3);
      pos.y += amt * (H * 0.3 + (rnd(i, 32) - 0.5) * H * 0.35);
      pos.z += amt * 3;
      q.multiply(setRot(_q, amt * 1.2, amt * (rnd(i, 33) - 0.5) * 2, 0));
      break;
    case "deck":
    case "panel":
      pos.z += amt * 2;
      break;
    default:
      pos.z += amt * 1.2;
      pos.x += amt * (rnd(i, 34) - 0.5) * W * 0.08;
      pos.y += amt * (rnd(i, 35) - 0.5) * H * 0.08;
  }
}
