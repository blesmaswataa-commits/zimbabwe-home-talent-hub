export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" className="fill-primary" />
      <path d="M10 20.5 20 12l10 8.5V29a1 1 0 0 1-1 1h-5.5v-6h-7v6H11a1 1 0 0 1-1-1z" className="fill-primary-foreground" />
    </svg>
  );
}
