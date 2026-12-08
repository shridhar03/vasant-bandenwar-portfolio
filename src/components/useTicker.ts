"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { scroll } from "@/lib/store";

/** Re-renders only when a value derived from scroll progress changes. */
export function useProgressValue<T>(derive: (p: number) => T): T {
  const [value, setValue] = useState<T>(() => derive(scroll.progress));
  useEffect(() => {
    let last = derive(scroll.progress);
    const tick = () => {
      const v = derive(scroll.progress);
      if (v !== last) {
        last = v;
        setValue(v);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
    // derive is expected to be a stable module-level function
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return value;
}
