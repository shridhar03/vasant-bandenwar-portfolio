import Scramble from "./Scramble";

export default function Footer() {
  return (
    <footer id="contact" className="relative z-30 flex min-h-screen flex-col justify-between bg-paper px-5 pb-8 pt-[18vh] md:px-8">
      <div>
        <h2 className="display text-[clamp(48px,9.5vw,168px)]">
          Let&apos;s make
          <br />
          something <Scramble word="timeless" />
        </h2>
        <div className="mt-14 grid gap-8 text-[14px] sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.14em] text-sub">Email</p>
            <a href="mailto:hello@shridharchavan.com" className="hover:underline">hello@shridharchavan.com</a>
          </div>
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.14em] text-sub">Phone</p>
            <a href="tel:+919876543210" className="hover:underline">+91 98765 43210</a>
          </div>
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.14em] text-sub">Instagram</p>
            <a href="https://instagram.com/shridharchavan.photo" target="_blank" rel="noreferrer" className="hover:underline">@shridharchavan.photo</a>
          </div>
          <div>
            <p className="mb-1 text-[11px] uppercase tracking-[0.14em] text-sub">Studio</p>
            <p>Mumbai, India</p>
          </div>
        </div>
        <a href="mailto:hello@shridharchavan.com?subject=Shoot%20enquiry" className="mt-12 inline-flex rounded-full bg-ink px-5 py-3 text-[13px] font-medium text-paper">
          Book a shoot →
        </a>
      </div>
      <div className="mt-20 flex flex-col gap-4 border-t border-ink/10 pt-5 text-[12px] text-sub md:flex-row md:items-center md:justify-between">
        <ul className="flex flex-wrap gap-5">
          <li><a href="#work" className="hover:text-ink">Work</a></li>
          <li><a href="#about" className="hover:text-ink">About</a></li>
          <li><a href="#services" className="hover:text-ink">Services</a></li>
          <li><a href="#journal" className="hover:text-ink">Journal</a></li>
          <li><a href="#top" className="hover:text-ink">Back to top ↑</a></li>
        </ul>
        <p>© {new Date().getFullYear()} Shridhar Chavan. All rights reserved.</p>
      </div>
    </footer>
  );
}
