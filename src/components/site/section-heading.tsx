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
    <div className="mb-8 flex items-end justify-between gap-5">
      <div className="max-w-2xl">
        <p className={`flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] ${dark ? "text-gold" : "text-primary"}`}>
          <span className="h-px w-5 bg-gold" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className={`mt-3 text-2xl font-extrabold tracking-tight md:text-3xl ${dark ? "text-navy-foreground" : "text-navy"}`}>
          {title}
        </h2>
        {description && <p className={`mt-3 text-sm leading-6 ${dark ? "text-navy-foreground/70" : "text-muted-foreground"}`}>{description}</p>}
      </div>
      {action && <div className="hidden shrink-0 sm:block">{action}</div>}
    </div>
  );
}
