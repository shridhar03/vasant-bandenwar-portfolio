"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { EffectComposer, ChromaticAberration } from "@react-three/postprocessing";
import type { ChromaticAberrationEffect } from "postprocessing";
import * as THREE from "three";
import { hero, scroll, theme } from "@/lib/store";

/**
 * Velocity-driven RGB split: near zero at rest, strong red/blue fringing
 * when the user scrolls fast. (Motion blur and depth softening are done
 * per card in the card shader, which keeps the transparent canvas intact.)
 */
export default function Effects({ mobile }: { mobile: boolean }) {
  const ca = useRef<ChromaticAberrationEffect>(null);
  const offset = useMemo(() => new THREE.Vector2(0.0006, 0.0003), []);

  useFrame(() => {
    const e = ca.current;
    if (!e) return;
    const v = Math.abs(scroll.velocity);
    const inFloat = scroll.progress < 0.08 && hero.scroll > 0.5;
    const base = inFloat ? 0.0007 : 0.00035;
    // fringing reads stronger on black, so dark mode uses ~30% less
    const amt = (base + v * 0.0065) * (1 - 0.3 * theme.dark);
    e.offset.set(amt, amt * 0.35 * Math.sign(scroll.velocity || 1));
  });

  return (
    <EffectComposer multisampling={mobile ? 0 : 4}>
      <ChromaticAberration ref={ca} offset={offset} radialModulation={false} modulationOffset={0} />
    </EffectComposer>
  );
}
