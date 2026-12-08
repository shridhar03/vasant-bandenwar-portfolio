import Scramble from "./Scramble";
import Words from "./Words";

/** Scene 1 headline (revealed as the hero hands over). Sits under the canvas so floating cards pass over it. */
export default function Hero() {
  return (
    <div className="js-hero absolute inset-0 px-5 pt-[16vh] md:px-8 md:pt-[17vh]">
      <h2 className="display flex flex-col justify-between gap-[34vh] text-[clamp(44px,7.6vw,132px)] md:flex-row md:gap-0">
        <span className="block">
          <span className="block"><Words text="Captured" className="js-hero-word" /></span>
          <span className="block"><Words text="already" className="js-hero-word" /></span>
        </span>
        <span className="block md:text-right">
          <span className="block"><Words text="Now watch" className="js-hero-word" /></span>
          <span className="block">
            <span className="word js-hero-word">it&nbsp;</span>
            <span className="word js-hero-word">
              <Scramble word="move" />
            </span>
          </span>
        </span>
      </h2>
      <p className="js-hero-word absolute bottom-8 left-5 max-w-[240px] text-[12px] leading-snug text-sub md:left-8">
        Vasant Bandenwar — portraits, weddings, fashion & travel photography. Scroll to explore.
      </p>
    </div>
  );
}
