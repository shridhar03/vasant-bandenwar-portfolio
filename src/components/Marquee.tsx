import Scramble from "./Scramble";

/** Scene 7: scroll-scrubbed horizontal line passing behind the card deck. */
export default function Marquee() {
  return (
    <div className="js-marquee marquee-mask pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden">
      <p className="js-marquee-track display inline-block whitespace-nowrap text-[clamp(56px,9vw,156px)] text-[color:var(--marquee)] will-change-transform">
        Skip the shortcut. Kill the <Scramble word="stock photo" /> look
      </p>
    </div>
  );
}
