"use client";

import { LIST_ITEMS, activeListIndex } from "@/lib/sequence";
import { useProgressValue } from "./useTicker";

/** Scene 6: sticky category list with the travelling arrow. */
export default function GalleryList() {
  const active = useProgressValue(activeListIndex);
  return (
    <div className="js-list pointer-events-none absolute left-6 top-[9vh] md:left-[5.5vw] md:top-[21vh]">
      <div className="js-list-inner relative flex">
        <div className="ruler mr-4 hidden w-[7px] self-stretch opacity-60 md:block" aria-hidden="true" />
        <ol className="display text-[30px] leading-[1.06] md:text-[clamp(44px,4.4vw,66px)]" aria-label="Galleries">
          {LIST_ITEMS.map((it, i) => (
            <li key={it.label} className={`js-list-item list-item ${i === active ? "is-active" : ""}`}>
              <a href="#work" className="pointer-events-auto inline-flex items-baseline" aria-current={i === active ? "true" : undefined}>
                <span className="arrow" aria-hidden="true">→</span>
                <span className="label">{it.label}</span>
                <span
                  className={`ml-3 text-[11px] font-normal tracking-normal text-sub transition-opacity duration-300 ${
                    i === active ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {it.layout}
                </span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** Small caption + progress line sitting on the large "Grid" photo. */
export function GridCaption() {
  const active = useProgressValue(activeListIndex);
  return (
    <div
      className={`pointer-events-none absolute hidden w-[24vh] text-[11px] leading-tight text-white transition-opacity duration-500 md:block ${
        active === 2 ? "opacity-100" : "opacity-0"
      }`}
      style={{ left: "calc(72vw - 32vh + 20px)", bottom: "calc(5vh + 22px)" }}
    >
      <p className="font-medium">Fashion — Look 04</p>
      <p className="opacity-70">Mumbai, studio daylight</p>
      <div className="mt-2 h-px w-full bg-white/30">
        <div className="js-caption-bar h-px w-1/3 bg-white" />
      </div>
    </div>
  );
}
