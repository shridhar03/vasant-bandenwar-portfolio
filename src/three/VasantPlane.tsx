"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { hero } from "@/lib/store";
import { asset } from "@/lib/asset";

const Z = 1; // sits in front of the hero band, behind Scene 1's nearest cards
const FOV = 35;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Shridhar (walk-in video with a packed alpha matte, or the still cutout) drawn as a plane inside the
 * 3D scene, so cards flying out of the carousel pass in front of him with natural depth.
 */
export default function VasantPlane({ mobile }: { mobile: boolean }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: {
          uMap: { value: null as THREE.Texture | null },
          uOpacity: { value: 0 },
          uBlur: { value: 0 },
          uShadow: { value: 0 },
          uShadowX: { value: 0.55 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform sampler2D uMap;
          uniform float uOpacity, uBlur, uShadow, uShadowX;
          varying vec2 vUv;
          void main() {
            // the walk-in footage is opaque (dark backdrop): keep a soft oval around him and
            // let the rest dissolve so the carousel stays visible on either side
            vec4 c = texture2D(uMap, vUv, uBlur);
            vec2 q = vec2((vUv.x - 0.5) / 0.36, max(0.0, vUv.y - 0.42) / 0.66);
            c.a = 1.0 - smoothstep(0.62, 1.0, length(q));
            c.a *= smoothstep(0.0, 0.03, vUv.y);
            // light mode: very soft, wide contact shadow under him so he doesn't float
            vec2 d = vec2((vUv.x - uShadowX) / 0.32, vUv.y / 0.09);
            float sh = uShadow * exp(-dot(d, d));
            vec3 col = c.rgb;
            float a = c.a + sh * (1.0 - c.a);
            col = a > 0.0 ? col * c.a / a : col;
            gl_FragColor = vec4(col, a * uOpacity);
            #include <colorspace_fragment>
          }
        `,
      }),
    []
  );
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  // still cutout texture (also the fallback when alpha video is not available)
  const still = useMemo(() => {
    const t = new THREE.TextureLoader().load(asset(mobile ? "/media/vasant-cutout-mobile.png" : "/media/vasant-cutout.png"));
    t.colorSpace = THREE.SRGBColorSpace;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  }, [mobile]);

  const video = useMemo(() => {
    if (typeof document === "undefined") return null;
    const el = document.getElementById("vasant-video") as HTMLVideoElement | null;
    if (!el) return null;
    const t = new THREE.VideoTexture(el);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  useEffect(
    () => () => {
      material.dispose();
      geometry.dispose();
      still.dispose();
      video?.dispose();
    },
    [material, geometry, still, video]
  );

  const mesh = useMemo(() => {
    const m = new THREE.Mesh(geometry, material);
    m.frustumCulled = false;
    m.renderOrder = 1;
    return m;
  }, [geometry, material]);

  useFrame(() => {
    const u = material.uniforms;
    const useVideo = hero.media === "video" && video;
    u.uMap.value = useVideo ? video : still;
    const img = (useVideo ? video!.image : still.image) as { videoWidth?: number; width?: number; videoHeight?: number; height?: number } | undefined;
    const mw = img?.videoWidth || img?.width || (mobile ? 1080 : 1920);
    const mh = img?.videoHeight || img?.height || (mobile ? 1920 : 1080);
    const aspect = mw / mh;

    // 86% of the viewport height, standing on the bottom edge (the oval mask fades the sides)
    const d = camera.position.z - Z;
    const visH = 2 * d * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const visW = visH * (size.width / size.height);
    const h = visH * (mobile ? 0.78 : 0.86);
    const w = h * aspect;
    const baseY = -(visH - h) / 2;

    // transition: recede (scale 1 → 0.88, down ~8vh, blur, fade) between 20% and 75%
    const r = smooth(0.2, 0.75, hero.scroll);
    const scale = 1 - 0.12 * r;
    // no video available: a gentle drift-in stands in for the walk
    const walkX = useVideo ? 0 : -(1 - hero.walk) * visW * 0.62;
    mesh.position.set(walkX, baseY - r * visH * 0.08 - (1 - scale) * h * 0.5, Z + 1.8 * hero.scroll);
    mesh.scale.set(w * scale, h * scale, 1);
    u.uOpacity.value = hero.appear * (1 - r);
    u.uBlur.value = r * 5;
    u.uShadow.value = 0; // footage carries its own floor; no contact shadow needed
    u.uShadowX.value = mobile ? 0.5 : 0.55;
    mesh.visible = u.uOpacity.value > 0.003;
  });

  return <primitive object={mesh} />;
}
