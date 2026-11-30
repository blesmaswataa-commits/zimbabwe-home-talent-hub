import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Baby, Briefcase, ChefHat, ClipboardCheck, Flower2, HeartHandshake, Home, MapPin, Search, ShieldCheck, Sparkles, UserPlus, Users, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SearchBar } from "@/components/site/search-bar";
import { WorkerCard } from "@/components/site/worker-card";
import { meta } from "@/components/site/page";
import { HowItWorks } from "@/components/site/how-it-works";
import { SectionHeading } from "@/components/site/section-heading";
import { EmptyState } from "@/components/site/empty-state";
import { JobsEmpty } from "@/components/site/jobs-empty";
import { CATEGORIES, LOCATIONS } from "@/lib/workers";
import { marketplaceQuery } from "@/lib/marketplace.queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => meta("Find Trusted Domestic Workers in Zimbabwe — HomeStaff Zimbabwe", "Find trusted maids, nannies, cooks, caregivers and housekeepers across Zimbabwe, or create a free profile to find your next employer."),
  component: Index,
});

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  maid: Home,
  nanny: Baby,
  cook: ChefHat,
  caregiver: HeartHandshake,
  gardener: Flower2,
  assistant: Wrench,
  house_manager: Briefcase,
  other: Sparkles,
};

function Index() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const featured = data.workers.filter((worker) => worker.listing !== "free").slice(0, 3);
  const recent = [...data.workers].sort((a, b) => a.registeredDaysAgo - b.registeredDaysAgo).slice(0, 4);

  return (
    <>
      <section className="overflow-hidden border-b border-border bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-navy shadow-sm">
                <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" /> Every profile reviewed before it goes live
              </span>
              <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight text-navy sm:text-5xl lg:text-[3.65rem]">
                Find Trusted Domestic Workers in <span className="text-primary">Zimbabwe</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
                Connect with reliable maids, nannies, cooks, caregivers and housekeepers. Search with confidence, or create a free profile and find your next employer.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link to="/workers" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-navy px-6 text-sm font-bold text-navy-foreground transition hover:bg-navy/90">
                  <Search className="size-4" /> Find a Worker
                </Link>
                <Link to="/jobs" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-bold text-navy transition hover:border-primary hover:text-primary">
                  <UserPlus className="size-4" /> Find a Job
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-4 text-primary" /> Free to browse</span>
                <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-primary" /> Across Zimbabwe</span>
                <span className="inline-flex items-center gap-1.5"><Users className="size-4 text-primary" /> Direct connections</span>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="relative rounded-3xl bg-navy p-7 text-navy-foreground shadow-xl">
                <span className="absolute right-7 top-7 size-2 rounded-full bg-gold" aria-hidden="true" />
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-gold">The HomeStaff standard</p>
                <h2 className="mt-4 max-w-xs text-2xl font-extrabold leading-tight">Good information makes better beginnings.</h2>
                <div className="mt-7 space-y-5">
                  <div className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy-foreground/10 text-gold"><ClipboardCheck className="size-4" /></span><div><h3 className="text-sm font-bold">Reviewed profiles</h3><p className="mt-1 text-sm leading-5 text-navy-foreground/65">Registrations stay private until our team approves them.</p></div></div>
                  <div className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy-foreground/10 text-gold"><Search className="size-4" /></span><div><h3 className="text-sm font-bold">Search that fits your home</h3><p className="mt-1 text-sm leading-5 text-navy-foreground/65">Compare category, town, salary and availability.</p></div></div>
                  <div className="flex gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy-foreground/10 text-gold"><HeartHandshake className="size-4" /></span><div><h3 className="text-sm font-bold">A direct conversation</h3><p className="mt-1 text-sm leading-5 text-navy-foreground/65">Shortlist, contact and request an interview in one place.</p></div></div>
                </div>
                <div className="mt-7 grid grid-cols-2 gap-3 border-t border-navy-foreground/10 pt-5">
                  <div><p className="text-2xl font-extrabold text-gold">{data.workers.length}</p><p className="mt-1 text-xs text-navy-foreground/60">approved profiles</p></div>
                  <div><p className="text-2xl font-extrabold text-gold">{LOCATIONS.length}</p><p className="mt-1 text-xs text-navy-foreground/60">towns & cities</p></div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-9 rounded-2xl border border-border/80 bg-card p-3 shadow-card md:p-4">
            <div className="mb-3 flex items-center justify-between gap-3 px-1"><div><h2 className="text-sm font-extrabold text-navy">Start with what your home needs</h2><p className="mt-0.5 text-xs text-muted-foreground">Search reviewed worker profiles in a few taps.</p></div><span className="hidden text-xs font-semibold text-muted-foreground sm:block">No account needed</span></div>
            <SearchBar />
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-border px-4 sm:px-6 lg:px-8">
          <div className="px-2 py-5 text-center sm:px-5"><p className="text-lg font-extrabold text-navy sm:text-xl">{data.workers.length}</p><p className="mt-1 text-[11px] font-semibold text-muted-foreground sm:text-xs">Approved profiles</p></div>
          <div className="px-2 py-5 text-center sm:px-5"><p className="text-lg font-extrabold text-navy sm:text-xl">{CATEGORIES.length}</p><p className="mt-1 text-[11px] font-semibold text-muted-foreground sm:text-xs">Domestic categories</p></div>
          <div className="px-2 py-5 text-center sm:px-5"><p className="text-lg font-extrabold text-navy sm:text-xl">100%</p><p className="mt-1 text-[11px] font-semibold text-muted-foreground sm:text-xs">Free to browse</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow="Find the right fit" title="Browse by job category" description="From everyday household support to specialist care, start with the skills your home needs." />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Sparkles;
            return (
              <Link key={category.id} to="/workers" search={{ category: category.id }} className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card sm:flex-col sm:items-start sm:gap-4 sm:p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-primary-foreground sm:size-11"><Icon className="size-5" /></span>
                <span className="text-sm font-bold leading-snug text-navy">{category.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-surface-muted py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Extra visibility" title="Featured workers" description="Paid visibility only appears after our team confirms payment. Every profile still goes through review." action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">View all <ArrowRight className="size-4" /></Link>} />
          {featured.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}</div> : <EmptyState icon={Sparkles} title="Featured profiles are coming soon"><p>Paid boosts activate only after payment is confirmed. Browse all approved workers to find your next household helper.</p><Link to="/workers" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Browse approved workers <ArrowRight className="size-4" /></Link></EmptyState>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow="Fresh opportunities" title="Latest jobs" description="A place for reviewed household vacancies and new ways to connect with employers." action={<Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">Find a job <ArrowRight className="size-4" /></Link>} />
        <JobsEmpty compact />
      </section>

      <section className="border-y border-border bg-surface-muted py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="New on HomeStaff" title="Recently reviewed workers" description="Meet the newest approved profiles on the marketplace." action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">View all <ArrowRight className="size-4" /></Link>} />
          {recent.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{recent.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}</div> : <EmptyState icon={Users} title="Your profile could be next"><p>Registration is free. Submit your details and our team will review your profile before it appears publicly.</p><Link to="/register" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy hover:border-primary">Register as a Worker <ArrowRight className="size-4" /></Link></EmptyState>}
        </div>
      </section>

      <HowItWorks />
      <Trust />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-6 rounded-3xl bg-primary p-7 text-primary-foreground md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-soft">For workers</p><h2 className="mt-2 text-2xl font-extrabold md:text-3xl">Ready for your next opportunity?</h2><p className="mt-2 max-w-lg text-sm leading-6 text-primary-foreground/85">Create a free profile and let families across Zimbabwe find you. Your information stays private until our team approves it.</p></div>
          <Link to="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-background px-6 text-sm font-bold text-navy transition hover:bg-gold-soft">Register as a Worker <ArrowRight className="size-4" /></Link>
        </div>
      </section>
    </>
  );
}

function Trust() {
  const items = [
    { icon: BadgeCheck, title: "Reviewed before publication", text: "Every worker registration is checked by our team before it appears on the public marketplace." },
    { icon: ShieldCheck, title: "Privacy where it matters", text: "CVs and reference notes stay private. Only the public profile details are shared after approval." },
    { icon: ClipboardCheck, title: "Hire with care", text: "Check identity and references, meet safely and agree on duties, salary and working terms before hiring." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <SectionHeading eyebrow="Trust & safety" title="A marketplace built on better information" description="HomeStaff helps you start the conversation. You stay in control of every hiring and employment decision." />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => <div key={item.title} className="rounded-2xl border border-border bg-card p-5"><span className="grid size-10 place-items-center rounded-xl bg-gold-soft text-navy"><item.icon className="size-5" /></span><h3 className="mt-4 font-extrabold text-navy">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p></div>)}
      </div>
    </section>
  );
}
