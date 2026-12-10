"use client";

import { photos, thumb } from "@/lib/photos";
import { activeStep } from "@/lib/sequence";
import { useProgressValue } from "./useTicker";

const STEPS = [
  { n: "01", title: "Book the shoot", text: "Pick a date, share your story and the mood you want. The rest is on me." },
  { n: "02", title: "Shoot day", text: "Natural direction, real moments, light shaped on location or in studio." },
  { n: "03", title: "Edit & deliver", text: "Hand-graded images in a private online gallery, ready to download and print." },
];

const STATUS = ["Booking confirmed", "Shooting · 312 frames", "Delivered · 48 selects"];

function Slider({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-[9px] text-white/45">
        <span>{label}</span>
        <span>{Math.round(value * 100 - 50)}</span>
      </div>
      <div className="relative h-[3px] rounded-full bg-white/10">
        <div className="absolute inset-y-0 left-0 rounded-full bg-white/35" style={{ width: `${value * 100}%` }} />
        <div className="absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" style={{ left: `${value * 100}%` }} />
      </div>
    </div>
  );
}

/** Scene 8 dark panel: Shridhar C's client gallery / proofing app. Lives under the canvas. */
export function Panel() {
  const step = useProgressValue(activeStep);
  const s = Math.max(0, step);
  const film = photos.slice(18, 22);
  return (
    <div className="js-panel absolute left-[4vw] top-[7vh] h-[50vh] w-[92vw] rounded-[16px] border border-[color:var(--surface-border)] bg-panel p-2.5 text-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)] md:left-[3.5vw] md:top-[10vh] md:h-[80vh] md:w-[57vw] md:p-3">
      <div className="flex h-full flex-col gap-2.5">
        {/* top bar */}
        <div className="flex h-7 shrink-0 items-center justify-between px-1 text-[10px]">
          <div className="flex items-center gap-3">
            <span className="flex gap-1" aria-hidden="true">
              <i className="h-2 w-2 rounded-full bg-white/20" />
              <i className="h-2 w-2 rounded-full bg-white/20" />
              <i className="h-2 w-2 rounded-full bg-white/20" />
            </span>
            <span className="font-medium">Shridhar C · Client gallery</span>
            <span className="hidden text-white/40 md:inline">Mehta wedding — 248 photos</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-white/40 md:inline">{STATUS[s]}</span>
            <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-medium text-[#111]">Share</span>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 gap-2.5">
          {/* thumbnails */}
          <aside className="hidden w-[15%] shrink-0 flex-col gap-2 rounded-lg bg-black/20 p-2 md:flex">
            <p className="text-[9px] uppercase tracking-wider text-white/40">Selects</p>
            <div className="grid grid-cols-2 gap-1.5">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} data-slot="thumb" className="aspect-[3/4] w-full bg-white/5" />
              ))}
            </div>
            <div className="mt-auto space-y-1 text-[9px] text-white/40">
              <p>Favourites · 48</p>
              <p>Prints · 12</p>
            </div>
          </aside>

          {/* main photo slot */}
          <div className="flex min-w-0 flex-1 items-center justify-center rounded-lg bg-[#141417]">
            <div data-slot="main" className="aspect-[3/4] h-[88%] max-w-[80%] bg-white/5" />
          </div>

          {/* settings */}
          <aside className="hidden w-[19%] shrink-0 flex-col gap-4 rounded-lg bg-black/20 p-3 md:flex">
            <p className="text-[9px] uppercase tracking-wider text-white/40">Edit</p>
            <Slider label="Exposure" value={0.55 + s * 0.05} />
            <Slider label="Contrast" value={0.62} />
            <Slider label="Warmth" value={0.48 + s * 0.08} />
            <Slider label="Grain" value={0.3} />
            <p className="pt-1 text-[9px] uppercase tracking-wider text-white/40">Grade</p>
            <div className="flex flex-wrap gap-1.5 text-[9px]">
              {["Cream", "Noir", "Sky"].map((g, i) => (
                <span key={g} className={`rounded-full px-2 py-0.5 ${i === s ? "bg-white text-[#111]" : "bg-white/10 text-white/60"}`}>
                  {g}
                </span>
              ))}
            </div>
            <span className="mt-auto rounded-full bg-white py-1.5 text-center text-[10px] font-medium text-[#111]">Download all</span>
          </aside>
        </div>

        {/* filmstrip */}
        <div className="flex h-[15%] shrink-0 items-center gap-2 rounded-lg bg-black/20 px-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-[8px] text-[#111]" aria-hidden="true">
            ▶
          </span>
          <div className="flex h-[78%] min-w-0 flex-1 items-center gap-1.5 overflow-hidden">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} data-slot="film" className="aspect-[3/4] h-full shrink-0 bg-white/5" />
            ))}
            {film.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.src} src={thumb(p.src, 120)} alt={p.alt} loading="lazy" className="aspect-[3/4] h-full shrink-0 object-cover opacity-80" />
            ))}
          </div>
          <span className="hidden shrink-0 text-[9px] tabular-nums text-white/40 md:inline">00:12 / 01:48</span>
        </div>
      </div>
    </div>
  );
}

/** Scene 8 right column: numbered steps on a dotted ruler. Lives over the canvas. */
export function Steps() {
  const step = useProgressValue(activeStep);
  return (
    <div className="js-steps pointer-events-none absolute left-6 right-6 top-[60vh] md:left-auto md:right-[5vw] md:top-[20vh] md:w-[28vw]">
      <p className="js-step-kicker mb-6 text-[11px] uppercase tracking-[0.14em] text-sub">How it works</p>
      <ol className="relative space-y-5 md:space-y-10">
        <span className="dotted-v absolute bottom-3 left-[13px] top-3 w-px" aria-hidden="true" />
        {STEPS.map((st, i) => (
          <li key={st.n} className="js-step relative">
            <div className={`flex gap-4 transition-opacity duration-500 ${step >= 0 && i !== step ? "opacity-40" : "opacity-100"}`}>
              <span className="relative z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border border-ink/40 bg-paper text-[9px] tabular-nums">
                {st.n}
              </span>
              <div>
                <h3 className="text-[18px] font-medium tracking-tight md:text-[22px]">{st.title}</h3>
                <p className="mt-1 max-w-[300px] text-[12px] leading-snug text-sub md:text-[13px]">{st.text}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
