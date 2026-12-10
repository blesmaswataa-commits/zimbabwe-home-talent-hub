import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-surface-muted">
      <div className="relative mx-auto max-w-7xl px-4 py-11 sm:px-6 md:py-16 lg:px-8">
        {eyebrow && <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><span className="h-px w-5 bg-gold" />{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-navy md:text-[2.65rem]">{title}</h1>
        {children && <div className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">{children}</div>}
      </div>
    </section>
  );
}

export function Prose({ children }: { children: ReactNode }) {
  return <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 leading-7 text-muted-foreground [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-navy">{children}</div>;
}

export function meta(title: string, description: string) {
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
