import { Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Building2, CalendarDays, CheckCircle2, ClipboardList, MapPin, MessageCircle, ShieldCheck, Store } from "lucide-react";

type ServicePageConfig = {
  eyebrow: string; title: string; intro: string; icon: typeof Building2;
  benefits: string[]; steps: string[]; caution: string; cta: string;
};

export function ServiceLanding({ config }: { config: ServicePageConfig }) {
  const Icon = config.icon;
  return <main className="min-h-screen bg-background">
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <Link to="/explore" className="text-sm font-semibold text-primary-foreground/75 hover:text-primary-foreground">← All HomeStaff services</Link>
        <div className="mt-8 flex size-14 items-center justify-center rounded-2xl bg-gold text-forest-deep"><Icon className="size-7"/></div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-gold">{config.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{config.title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-primary-foreground/85">{config.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/contact" className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep">{config.cta}<ArrowRight className="size-4"/></Link>
          <Link to="/explore" className="inline-flex h-12 items-center rounded-xl border border-primary-foreground/35 px-5 text-sm font-bold text-primary-foreground">Explore other services</Link>
        </div>
      </div>
    </section>
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.1fr_.9fr] md:py-16 lg:px-8">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">What this service will offer</p>
        <h2 className="mt-2 text-2xl font-extrabold text-navy">Designed for Zimbabwe</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">{config.benefits.map((benefit)=><div key={benefit} className="flex gap-3 rounded-xl border border-border bg-card p-4"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary"/><span className="text-sm font-semibold leading-6 text-navy">{benefit}</span></div>)}</div>
        <div className="mt-8 rounded-2xl border border-border bg-surface-muted p-5">
          <div className="flex items-center gap-2 text-navy"><ShieldCheck className="size-5 text-primary"/><h3 className="font-extrabold">Safety comes first</h3></div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{config.caution}</p>
        </div>
      </div>
      <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">How it will work</p>
        <ol className="mt-5 space-y-5">{config.steps.map((step,i)=><li key={step} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">{i+1}</span><span className="pt-1 text-sm font-semibold leading-6 text-navy">{step}</span></li>)}</ol>
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-sm font-extrabold text-navy">Interested in using or listing here?</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Contact the HomeStaff team to register your interest while we prepare verified listings and the secure transaction workflow.</p>
          <Link to="/contact" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"><MessageCircle className="size-4"/> Contact HomeStaff</Link>
        </div>
      </aside>
    </section>
    <section className="border-t border-border bg-surface-muted"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8"><div className="flex items-center gap-3"><BadgeCheck className="size-5 text-primary"/><p className="text-sm font-bold text-navy">HomeStaff Zimbabwe — one platform, more possibilities.</p></div><Link to="/" className="text-sm font-extrabold text-primary hover:underline">Back to homepage</Link></div></section>
  </main>;
}
