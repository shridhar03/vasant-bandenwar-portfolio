/** "Book a shoot" pill with a solid circle arrow icon. Black in light mode, white in dark mode. */
export default function BookPill({ className = "", href = "#contact", small = false }: { className?: string; href?: string; small?: boolean }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full bg-ink font-medium text-paper transition-transform hover:scale-[1.03] ${
        small ? "py-1 pl-1 pr-3 text-[11.5px]" : "py-1.5 pl-1.5 pr-4 text-[12.5px]"
      } ${className}`}
    >
      <span className={`flex items-center justify-center rounded-full bg-paper text-ink ${small ? "h-5 w-5 text-[10px]" : "h-6 w-6 text-[11px]"}`} aria-hidden="true">
        →
      </span>
      Book a shoot
    </a>
  );
}
