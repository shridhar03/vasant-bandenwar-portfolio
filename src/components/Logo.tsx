export default function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <rect width="20" height="20" rx="5" fill="#111" />
      <circle cx="10" cy="10" r="4.2" fill="none" stroke="#f1efea" strokeWidth="1.6" />
      <circle cx="10" cy="10" r="1.3" fill="#f1efea" />
    </svg>
  );
}
