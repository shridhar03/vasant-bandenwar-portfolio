import * as THREE from "three";
import { photos } from "@/lib/photos";

/* ------------------------------------------------------------------ */
/* Shared geometry: a 1 x 4/3 plane with enough rows for the paper roll */
/* ------------------------------------------------------------------ */
export function makeCardGeometry() {
  return new THREE.PlaneGeometry(1, 4 / 3, 2, 48);
}

/* ------------------------------------------------------------------ */
/* Textures: one placeholder colour per photo, swapped for the real     */
/* image when it streams in (lazy, a few at a time).                    */
/* ------------------------------------------------------------------ */
const cache: THREE.Texture[] = [];
let started = false;

function colorTexture(hex: string) {
  const c = new THREE.Color(hex);
  const data = new Uint8Array([
    Math.round(c.r * 255),
    Math.round(c.g * 255),
    Math.round(c.b * 255),
    255,
  ]);
  const t = new THREE.DataTexture(data, 1, 1);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** Procedural fallback if an image cannot be fetched (offline, blocked). */
function fallbackCanvas(hex: string, i: number) {
  const cv = document.createElement("canvas");
  cv.width = 192;
  cv.height = 256;
  const g = cv.getContext("2d")!;
  g.fillStyle = hex;
  g.fillRect(0, 0, 192, 256);
  g.fillStyle = i % 3 === 0 ? "#f1efea" : "#111111";
  g.beginPath();
  g.ellipse(96, 104, 28, 34, 0, 0, Math.PI * 2);
  g.fill();
  g.fillRect(52, 150, 88, 120);
  return cv;
}

export interface PhotoTex {
  get: (i: number) => THREE.Texture;
  onUpdate: (cb: (photoIndex: number, tex: THREE.Texture) => void) => () => void;
}

const listeners = new Set<(i: number, t: THREE.Texture) => void>();
let settled = 0;
const waiters: { n: number; resolve: () => void }[] = [];
function markSettled() {
  settled++;
  for (let k = waiters.length - 1; k >= 0; k--) {
    if (settled >= waiters[k].n) {
      waiters[k].resolve();
      waiters.splice(k, 1);
    }
  }
}

/** Resolves once the first `n` photos have loaded (or failed and fallen back). */
export function texturesReady(n: number): Promise<void> {
  if (settled >= n) return Promise.resolve();
  return new Promise((resolve) => waiters.push({ n, resolve }));
}

export function getPhotoTextures(maxAnisotropy: number): PhotoTex {
  if (cache.length === 0) {
    photos.forEach((p) => cache.push(colorTexture(p.color)));
  }
  if (!started && typeof window !== "undefined") {
    started = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    let next = 0;
    const CONCURRENCY = 4;
    const publish = (i: number, tex: THREE.Texture) => {
      cache[i] = tex;
      listeners.forEach((cb) => cb(i, tex));
      markSettled();
    };
    const loadOne = () => {
      const i = next++;
      if (i >= photos.length) return;
      loader.load(
        photos[i].src,
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.generateMipmaps = true;
          tex.minFilter = THREE.LinearMipmapLinearFilter;
          tex.anisotropy = Math.min(4, maxAnisotropy);
          tex.needsUpdate = true;
          publish(i, tex);
          loadOne();
        },
        undefined,
        () => {
          const tex = new THREE.CanvasTexture(fallbackCanvas(photos[i].color, i));
          tex.colorSpace = THREE.SRGBColorSpace;
          publish(i, tex);
          loadOne();
        }
      );
    };
    for (let k = 0; k < CONCURRENCY; k++) loadOne();
  }
  return {
    get: (i) => cache[i % cache.length],
    onUpdate: (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Magazine-cover title for the Reveal layout                           */
/* ------------------------------------------------------------------ */
export function makeTitleTexture() {
  const cv = document.createElement("canvas");
  cv.width = 768;
  cv.height = 1024;
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  const draw = () => {
    const g = cv.getContext("2d")!;
    const family = getComputedStyle(document.body).fontFamily || "Helvetica Neue, Arial, sans-serif";
    g.clearRect(0, 0, 768, 1024);
    g.fillStyle = "#111111";
    g.textBaseline = "top";
    g.textAlign = "left";
    g.font = `500 92px ${family}`;
    ["Modern", "Portraits", "for Today"].forEach((l, k) => g.fillText(l, 84, 92 + k * 88));
    g.font = `500 22px ${family}`;
    g.fillText("SHRIDHAR C — ISSUE 07", 84, 940);
    g.textAlign = "right";
    g.fillText("PORTRAITS", 684, 940);
    t.needsUpdate = true;
  };
  draw();
  // redraw once the web font is ready so the cover uses Geist
  document.fonts?.ready.then(draw).catch(() => {});
  return t;
}

/* ------------------------------------------------------------------ */
/* Card shader                                                          */
/* ------------------------------------------------------------------ */
const vertex = /* glsl */ `
uniform float uRoll;
uniform float uBend;
varying vec2 vUv;
varying float vRolled;
varying float vDepth;

void main() {
  vUv = uv;
  vec3 p = position;
  // velocity bend: thin poster flexing as it moves
  p.z += sin(uv.x * 3.14159) * uBend + sin(uv.y * 3.14159) * uBend * 0.6;
  vRolled = 0.0;
  if (uRoll > 0.0) {
    float h = 4.0 / 3.0;
    float r = 0.075;
    float L = -h * 0.5 + uRoll * (h + r * 6.28318);
    float d = L - p.y;
    if (d > 0.0) {
      float th = d / r;
      float rr = r * (1.0 + th * 0.012);
      p.y = L - rr * sin(th);
      p.z += rr * (1.0 - cos(th));
      vRolled = 1.0;
    }
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `
uniform sampler2D uTex;
uniform sampler2D uTex2;
uniform sampler2D uTitleTex;
uniform float uOpacity;
uniform float uDissolve;
uniform float uReveal;
uniform float uMat;
uniform float uTitle;
uniform float uBlur;
uniform vec2 uVel;
uniform vec3 uMatColor;
uniform vec3 uPaper;
uniform float uW;
uniform float uHeroFade;
uniform vec2 uRes;
uniform float uDark;
uniform vec3 uBg;
uniform float uFog;
varying vec2 vUv;
varying float vRolled;
varying float vDepth;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

vec3 sampleBlur(sampler2D t, vec2 uv) {
  vec3 c = vec3(0.0);
  for (int k = 0; k < 5; k++) {
    float f = float(k) / 4.0 - 0.5;
    c += texture2D(t, clamp(uv + uVel * f, 0.0, 1.0), uBlur).rgb;
  }
  return c / 5.0;
}

void main() {
  vec2 uv = vUv;

  // pixel-fragment dissolve (Field)
  if (uDissolve > 0.001) {
    vec2 b = floor(uv * vec2(12.0, 16.0));
    float edge = abs(uv.x - 0.5) + abs(uv.y - 0.5);
    if (hash(b) * 0.75 + edge * 0.5 < uDissolve) discard;
  }

  // wider (landscape) cards show a centre crop of the portrait image
  vec2 cuv = vec2(uv.x, 0.5 + (uv.y - 0.5) / max(uW, 1.0));

  // coloured mat (Reveal)
  vec2 iuv = cuv;
  float inside = 1.0;
  if (uMat > 0.001) {
    vec2 m = vec2(0.075, 0.075 * 0.75) * uMat;
    iuv = (uv - m) / (1.0 - 2.0 * m);
    inside = step(0.0, iuv.x) * step(iuv.x, 1.0) * step(0.0, iuv.y) * step(iuv.y, 1.0);
    iuv = clamp(iuv, 0.0, 1.0);
  }

  vec3 col = sampleBlur(uTex, iuv);

  // stepped, blocky wipe to a second image (Reveal)
  if (uReveal > 0.001) {
    vec2 b = floor(iuv * vec2(8.0, 10.0));
    float th = hash(b + 3.7) * 0.35 + (1.0 - iuv.y) * 0.65;
    vec3 c2 = sampleBlur(uTex2, iuv);
    col = mix(col, c2, step(th, uReveal));
  }

  col = mix(uMatColor, col, inside);

  if (uTitle > 0.001) {
    vec4 tt = texture2D(uTitleTex, uv);
    col = mix(col, tt.rgb, tt.a * uTitle);
  }

  // print-like punch: a touch more contrast
  col = clamp((col - 0.5) * 1.06 + 0.5, 0.0, 1.0);

  // the back of a rolled print is paper; other backs show the print slightly dimmed
  if (!gl_FrontFacing) col = vRolled > 0.5 ? mix(col, uPaper, 0.85) : col * 0.92;

  // dark mode: faint 1px edge highlight so cards separate from the black
  vec2 fw = fwidth(vUv);
  float edgeLine = 1.0 - step(1.5, min(min(vUv.x, 1.0 - vUv.x) / max(fw.x, 1e-5), min(vUv.y, 1.0 - vUv.y) / max(fw.y, 1e-5)));
  col = mix(col, vec3(1.0), 0.06 * uDark * edgeLine);

  // dark mode fog for far cards (drum / tilted grid)
  col = mix(col, uBg, smoothstep(12.5, 19.0, vDepth) * uFog * 0.85);

  // hero band: dissolve into the background at the far left/right and along the bottom
  float alpha = uOpacity;
  if (uHeroFade > 0.001) {
    float sx = gl_FragCoord.x / uRes.x;
    float edge = smoothstep(0.0, 0.17, sx) * smoothstep(0.0, 0.17, 1.0 - sx);
    float bottom = mix(0.2, 1.0, smoothstep(0.0, 0.62, vUv.y));
    alpha *= mix(1.0, edge * bottom, uHeroFade);
  }

  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

export function makeCardMaterial(tex: THREE.Texture, tex2: THREE.Texture, titleTex: THREE.Texture) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
    uniforms: {
      uTex: { value: tex },
      uTex2: { value: tex2 },
      uTitleTex: { value: titleTex },
      uOpacity: { value: 1 },
      uDissolve: { value: 0 },
      uReveal: { value: 0 },
      uMat: { value: 0 },
      uTitle: { value: 0 },
      uBlur: { value: 0 },
      uVel: { value: new THREE.Vector2() },
      uRoll: { value: 0 },
      uBend: { value: 0 },
      uMatColor: { value: new THREE.Color("#2f78d0") },
      uPaper: { value: new THREE.Color("#ece7dd") },
      uW: { value: 1 },
      uHeroFade: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uDark: { value: 0 },
      uBg: { value: new THREE.Color("#f1efea") },
      uFog: { value: 0 },
    },
  });
}
