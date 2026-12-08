"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { scroll } from "@/lib/store";
import { KEYS, locate, localProgress, weightOf } from "@/lib/sequence";
import { demo, rnd, unit, type Ctx } from "./layouts";

const PALETTE = ["#c8231b", "#111111", "#3b7fd0", "#d8d1c4", "#9c958a", "#e0dbd2"];

/** Small square "pixel fragments" for the Field layout (Scene 6, Street). */
export default function FieldParticles({ mobile }: { mobile: boolean }) {
  const count = mobile ? 220 : 520;
  const { geometry, material } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const base = new Float32Array(count * 3);
    const scatter = new Float32Array(count * 3);
    const color = new Float32Array(count * 3);
    const size = new Float32Array(count);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const a = rnd(i, 1) * Math.PI * 2;
      const r = Math.sqrt(rnd(i, 2)) * 0.18;
      base[i * 3] = Math.cos(a) * r * 1.3;
      base[i * 3 + 1] = Math.sin(a) * r;
      base[i * 3 + 2] = (rnd(i, 3) - 0.5) * 0.5;
      scatter[i * 3] = (rnd(i, 4) - 0.5) * 1.05;
      scatter[i * 3 + 1] = (rnd(i, 5) - 0.5) * 0.95;
      scatter[i * 3 + 2] = (rnd(i, 6) - 0.5) * 1.5;
      c.set(PALETTE[Math.floor(rnd(i, 7) * PALETTE.length)]);
      color.set([c.r, c.g, c.b], i * 3);
      size[i] = 3 + rnd(i, 8) * 9;
    }
    g.setAttribute("position", new THREE.BufferAttribute(base, 3));
    g.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uCenter: { value: new THREE.Vector3() },
        uScale: { value: 1 },
        uAmt: { value: 0 },
        uOpacity: { value: 0 },
        uTime: { value: 0 },
        uPx: { value: 1 },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aScatter;
        attribute vec3 aColor;
        attribute float aSize;
        uniform vec3 uCenter;
        uniform float uScale, uAmt, uTime, uPx;
        varying vec3 vColor;
        void main() {
          vColor = aColor;
          vec3 p = mix(position, aScatter, uAmt);
          p.x += sin(uTime * 0.6 + aSize) * 0.01 * uAmt;
          p.y += cos(uTime * 0.5 + aSize * 2.0) * 0.012 * uAmt;
          vec4 mv = modelViewMatrix * vec4(uCenter + p * uScale, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = aSize * uPx * (12.0 / -mv.z);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, uOpacity * 0.85);
          #include <colorspace_fragment>
        }
      `,
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame((state) => {
    const p = scroll.progress;
    const loc = locate(p);
    const w = weightOf("field", loc);
    const u = material.uniforms;
    u.uOpacity.value += (w - u.uOpacity.value) * 0.15;
    if (u.uOpacity.value < 0.005) {
      u.uOpacity.value = 0;
      return;
    }
    const { width: W, height: H } = state.viewport.getCurrentViewport(state.camera, [0, 0, 0]);
    const fieldIdx = KEYS.findIndex((k) => k.id === "field");
    const local = localProgress(fieldIdx, p);
    const ctx = { W, H, mobile } as Ctx;
    const d = demo(ctx);
    const U = unit(ctx) * d.k;
    u.uCenter.value.set(d.x, d.y, 0);
    u.uScale.value = U;
    // scatter out, float, then reassemble into the cluster
    u.uAmt.value = Math.sin(Math.min(1, Math.max(0, local)) * Math.PI) * 0.95;
    u.uTime.value = state.clock.elapsedTime;
    u.uPx.value = state.gl.getPixelRatio();
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
