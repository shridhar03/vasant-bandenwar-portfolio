/**
 * Scroll choreography. All values are fractions of the pinned scroll (0..1).
 * Each key is a card formation: cards hold that formation between `in` and `out`,
 * and morph from one key's `out` to the next key's `in`.
 */
export type LayoutId =
  | "float"
  | "drum"
  | "grid"
  | "carousel"
  | "ring"
  | "stack"
  | "roll"
  | "field"
  | "reveal"
  | "trail"
  | "deck"
  | "panel";

export const LIST_START = 0.46;
export const LIST_END = 0.8;
export const ITEM = (LIST_END - LIST_START) / 7;
const GAP = 0.012;

export const LIST_LAYOUTS: LayoutId[] = ["carousel", "ring", "stack", "roll", "field", "reveal", "trail"];

export const LIST_ITEMS = [
  { label: "Portraits", layout: "Carousel" },
  { label: "Weddings", layout: "Ring" },
  { label: "Fashion", layout: "Grid" },
  { label: "Editorial", layout: "Roll" },
  { label: "Street", layout: "Field" },
  { label: "Travel", layout: "Reveal" },
  { label: "Landscapes", layout: "Trail" },
] as const;

export interface Key {
  id: LayoutId;
  in: number;
  out: number;
}

export const KEYS: Key[] = [
  { id: "float", in: 0, out: 0.075 },
  { id: "drum", in: 0.145, out: 0.205 },
  { id: "grid", in: 0.29, out: 0.4 },
  ...LIST_LAYOUTS.map((id, k) => ({
    id,
    in: k === 0 ? 0.465 : LIST_START + k * ITEM + GAP,
    out: k === 6 ? 0.795 : LIST_START + (k + 1) * ITEM - GAP,
  })),
  { id: "deck", in: 0.835, out: 0.885 },
  { id: "panel", in: 0.93, out: 2 },
];

/** Scene timings for the HTML layer. */
export const T = {
  heroOut: [0.05, 0.1] as const,
  navOut: [0.03, 0.06] as const,
  startIn: 0.305,
  startOut: 0.39,
  listIn: 0.445,
  listOut: [0.795, 0.83] as const,
  marquee: [0.79, 0.9] as const,
  panelIn: [0.86, 0.905] as const,
  steps: [0.91, 0.935, 0.96] as const,
  stageOut: 1,
};

export interface Located {
  a: number;
  b: number;
  /** 0..1 progress of the morph from KEYS[a] to KEYS[b] (0 when holding). */
  t: number;
}

export function locate(p: number): Located {
  for (let k = 0; k < KEYS.length; k++) {
    const key = KEYS[k];
    if (p <= key.out) {
      if (p >= key.in || k === 0) return { a: k, b: k, t: 0 };
      const prev = KEYS[k - 1];
      return { a: k - 1, b: k, t: (p - prev.out) / (key.in - prev.out) };
    }
  }
  const last = KEYS.length - 1;
  return { a: last, b: last, t: 0 };
}

/** Local 0..1 progress of a formation, spanning its incoming and outgoing morphs. */
export function localProgress(k: number, p: number): number {
  const start = k === 0 ? 0 : KEYS[k - 1].out;
  const end = k === KEYS.length - 1 ? 1 : KEYS[k + 1].in;
  return Math.min(1, Math.max(0, (p - start) / (end - start)));
}

export function weightOf(id: LayoutId, loc: Located): number {
  const ia = KEYS[loc.a].id === id;
  const ib = KEYS[loc.b].id === id;
  if (loc.a === loc.b) return ia ? 1 : 0;
  return (ia ? 1 - loc.t : 0) + (ib ? loc.t : 0);
}

export function activeListIndex(p: number): number {
  if (p < LIST_START - 0.01 || p > LIST_END) return -1;
  return Math.min(6, Math.max(0, Math.floor((p - LIST_START) / ITEM)));
}

export function activeStep(p: number): number {
  if (p < T.steps[0]) return -1;
  if (p < T.steps[1]) return 0;
  if (p < T.steps[2]) return 1;
  return 2;
}
