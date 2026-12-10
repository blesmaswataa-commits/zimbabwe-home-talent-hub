import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-4 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:gap-5">
      <div className="max-w-2xl">
        <p className={`flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-gold" : "text-primary"}`}>
          <span className="h-px w-5 bg-gold" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className={`mt-3 text-2xl font-extrabold leading-tight tracking-tight md:text-3xl ${dark ? "text-navy-foreground" : "text-navy"}`}>
          {title}
        </h2>
        {description && <p className={`mt-3 text-sm leading-6 ${dark ? "text-navy-foreground/70" : "text-muted-foreground"}`}>{description}</p>}
      </div>
      {action && <div className="shrink-0 pt-1 sm:pt-0">{action}</div>}
    </div>
  );
}
