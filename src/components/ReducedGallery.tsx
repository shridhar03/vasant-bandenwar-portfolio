import { photos, thumb } from "@/lib/photos";
import { LIST_ITEMS } from "@/lib/sequence";
import Logo from "./Logo";
import BookPill from "./BookPill";
import { Signature } from "./HeroIntro";
import { asset } from "@/lib/asset";

/** prefers-reduced-motion: no 3D sequence, just simple fades and a static masonry gallery. */
export default function ReducedGallery() {
  return (
    <main id="top" className="px-5 pt-28 md:px-8">
      {/* static hero: cutout, a still row of photos, and the hero text */}
      <section className="fade-in relative grid items-end gap-8 md:grid-cols-[1fr_1.1fr]">
        <div className="order-2 md:order-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-sub">Hi, I&apos;m Shridhar</p>
          <h1 className="serif-display mt-3 text-[clamp(48px,5.3vw,82px)]">
            Portrait &amp;
            <br />
            Wedding Photographer
          </h1>
          <div className="mt-6">
            <BookPill />
          </div>
          <p className="mt-8 max-w-[300px] font-serif text-[14px] leading-[1.35] text-sub">
            “I help couples and brands who care about their story capture{" "}
            <strong className="font-normal text-ink">honest, timeless and cinematic frames</strong>, not just another photo.”
          </p>
          <Signature className="mt-3 h-[34px] w-[132px]" />
        </div>
        <div className="relative order-1 md:order-2">
          <div className="mb-[-12%] flex gap-2 overflow-hidden opacity-90" aria-hidden="true">
            {photos.slice(0, 6).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.src} src={thumb(p.src, 240)} alt="" className="aspect-[3/4] w-1/6 object-cover" />
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/media/shridhar-still.png")} alt="Shridhar Chavan, photographer" className="relative w-full" />
        </div>
      </section>
      <h2 className="display fade-in mt-24 text-[clamp(44px,7.6vw,132px)]">
        Captured already.
        <br />
        Now watch it (move).
      </h2>
      <section id="about" className="fade-in mt-20 grid gap-8 md:grid-cols-2">
        <h2 className="display text-[clamp(36px,5vw,84px)]">Start with the best frames</h2>
        <div className="space-y-4 text-[14px] text-sub">
          <p>Hundreds of hand-picked frames from portraits, weddings, fashion and travel.</p>
          <p>Pick a story. Feel the light. Skip the ordinary.</p>
          <ul className="flex flex-wrap gap-2 pt-2 text-ink">
            {LIST_ITEMS.map((i) => (
              <li key={i.label} className="rounded-full border border-ink/15 px-3 py-1 text-[12px]">{i.label}</li>
            ))}
          </ul>
        </div>
      </section>
      <section id="work" aria-label="Gallery" className="mt-16 columns-2 gap-3 md:columns-4">
        {photos.map((p) => (
          <figure key={p.src} className="fade-in mb-3 break-inside-avoid">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb(p.src, 480)} alt={p.alt} loading="lazy" className="aspect-[3/4] w-full object-cover" />
            <figcaption className="mt-1 text-[11px] text-sub">{p.category}</figcaption>
          </figure>
        ))}
      </section>
      <section id="services" className="fade-in mt-24 grid gap-10 md:grid-cols-3">
        {[
          ["01", "Book the shoot", "Pick a date, share your story and the mood you want. The rest is on me."],
          ["02", "Shoot day", "Natural direction, real moments, light shaped on location or in studio."],
          ["03", "Edit & deliver", "Hand-graded images in a private online gallery, ready to download and print."],
        ].map(([n, t, d]) => (
          <div key={n}>
            <span className="text-[11px] text-sub">{n}</span>
            <h3 className="mt-1 text-[22px] font-medium tracking-tight">{t}</h3>
            <p className="mt-1 text-[13px] text-sub">{d}</p>
          </div>
        ))}
      </section>
      <div id="journal" className="mt-24 flex items-center gap-2 text-[12px] text-sub">
        <Logo className="h-4 w-4" /> Journal coming soon
      </div>
    </main>
  );
}
