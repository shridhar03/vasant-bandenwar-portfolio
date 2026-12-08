import Words from "./Words";

/** Scene 4 copy, right side next to the tilted grid. */
export default function StartText() {
  return (
    <div className="js-start pointer-events-none absolute inset-x-6 bottom-[8vh] md:inset-x-auto md:bottom-auto md:right-[6vw] md:top-[24vh] md:w-[33vw]">
      <h2 className="display text-[clamp(40px,5.4vw,92px)]">
        <span className="block"><Words text="Start with" className="js-start-word" /></span>
        <span className="block"><Words text="the best" className="js-start-word" /></span>
        <span className="block"><Words text="frames" className="js-start-word" /></span>
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-6 text-[12px] leading-snug text-sub">
        <p className="js-start-fade max-w-[220px]">
          Hundreds of hand-picked frames from portraits, weddings, fashion and travel.
        </p>
        <p className="js-start-fade max-w-[200px] justify-self-end">Pick a story. Feel the light. Skip the ordinary.</p>
      </div>
      <a
        href="#work"
        className="js-start-fade pointer-events-auto mt-7 inline-flex rounded-full bg-ink px-4 py-2.5 text-[12px] font-medium text-paper"
      >
        View work →
      </a>
    </div>
  );
}
