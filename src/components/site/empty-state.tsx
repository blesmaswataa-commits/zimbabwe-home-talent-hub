import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
}: {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-10 text-center">
      <span className="mx-auto grid size-11 place-items-center rounded-xl bg-gold-soft text-navy">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-bold text-navy">{title}</h3>
      <div className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{children}</div>
      {action && <div className="mt-5 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}
