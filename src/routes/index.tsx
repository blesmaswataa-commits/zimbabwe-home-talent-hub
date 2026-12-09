import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, ClipboardCheck, MessageCircle, Search, ShieldCheck, Sparkles, UserPlus, Users } from "lucide-react";
import { ImageSlot } from "@/components/site/image-slot";
import { CATEGORY_PHOTOS, HERO_PHOTO } from "@/lib/site-images";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SearchBar } from "@/components/site/search-bar";
import { WorkerCard } from "@/components/site/worker-card";
import { meta } from "@/components/site/page";
import { HowItWorks } from "@/components/site/how-it-works";
import { SectionHeading } from "@/components/site/section-heading";
import { EmptyState } from "@/components/site/empty-state";
import { JobsEmpty } from "@/components/site/jobs-empty";
import { marketplaceQuery } from "@/lib/marketplace.queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => meta("Find Trusted Domestic Workers in Zimbabwe — HomeStaff Zimbabwe", "Find trusted maids, nannies, cooks, caregivers and housekeepers across Zimbabwe, or create a free profile to find your next employer."),
  component: Index,
});

const HOME_CATEGORIES = [
  { key: "maid", label: "Maid", category: "maid" },
  { key: "nanny", label: "Nanny", category: "nanny" },
  { key: "cook", label: "Cook", category: "cook" },
  { key: "gardener", label: "Gardener", category: "gardener" },
  { key: "caregiver", label: "Caregiver", category: "caregiver" },
  { key: "housekeeper", label: "Housekeeper", category: "maid" },
] as const;

function Index() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const featured = data.workers.filter((worker) => worker.listing !== "free").slice(0, 3);
  const recent = [...data.workers].sort((a, b) => a.registeredDaysAgo - b.registeredDaysAgo).slice(0, 4);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-hero-gradient text-navy-foreground">
        {HERO_PHOTO && (
          <>
            <ImageSlot photo={HERO_PHOTO} width={1600} height={900} priority className="!absolute inset-0 -z-20 size-full" captionClassName="bottom-3 right-3" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-br from-forest-deep/95 via-forest-deep/85 to-forest-deep/65" aria-hidden="true" />
          </>
        )}
        <div className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-28 top-12 -z-0 size-80 rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-12 top-28 -z-0 size-48 rounded-full border border-white/10" aria-hidden="true" />
        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:px-8 lg:py-24">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-3.5 py-2 text-xs font-bold tracking-wide text-gold shadow-sm backdrop-blur-sm">
              <ShieldCheck className="size-4" aria-hidden="true" /> Every profile is reviewed before publication
            </span>
            <h1 className="mt-6 text-[2.35rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.65rem]">
              Your home. <span className="text-gold">Your work.</span> Your marketplace.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
              Find household workers, discover local professionals, explore property and accommodation, and buy or sell across Zimbabwe.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/workers" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-forest-deep shadow-lg transition hover:-translate-y-0.5 hover:brightness-105">
                <Search className="size-4" aria-hidden="true" /> Find household workers
              </Link>
              <Link to="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15">
                <UserPlus className="size-4" aria-hidden="true" /> Create free worker profile
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/75">
              <span className="inline-flex items-center gap-2"><BadgeCheck className="size-4 text-gold" /> Search by role and location</span>
              <span className="inline-flex items-center gap-2"><Users className="size-4 text-gold" /> Across Zimbabwe</span>
            </div>
          </div>
          <div className="w-full lg:pl-2">
            <div className="rounded-[1.75rem] border border-white/60 bg-white p-4 text-navy shadow-[0_24px_80px_-24px_rgba(0,0,0,0.55)] sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary">
                  <Users className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Start your search</p>
                  <h2 className="mt-1 text-xl font-extrabold tracking-tight text-navy sm:text-2xl">Find household workers</h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">Search approved worker profiles by role and location.</p>
                </div>
              </div>
              <SearchBar />
              <div className="mt-5 border-t border-border pt-4">
                <p className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">Popular searches</p>
                <div className="flex flex-wrap gap-2">
                  {HOME_CATEGORIES.slice(0, 4).map((item) => (
                    <Link key={item.key} to="/workers" search={{ category: item.category }} className="rounded-full border border-border bg-surface-muted px-3.5 py-2 text-xs font-bold text-navy transition hover:border-primary/40 hover:bg-primary-soft hover:text-primary">
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
              <Link to="/workers" className="mt-5 flex min-h-11 items-center justify-between gap-3 rounded-xl bg-surface-muted px-4 py-3 text-sm font-bold text-navy transition hover:bg-primary-soft">
                <span>Explore all worker categories</span>
                <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden="true" />
              </Link>
            </div>
            <p className="mt-4 text-center text-xs font-medium text-white/70">A simpler way to find trusted help and work in Zimbabwe.</p>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <ul className="mx-auto grid max-w-7xl gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <li className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><BadgeCheck className="size-5" aria-hidden="true" /></span><span className="text-sm font-bold text-navy">Reviewed Profiles</span></li>
          <li className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><ClipboardCheck className="size-5" aria-hidden="true" /></span><span className="text-sm font-bold text-navy">Admin-approved listings</span></li>
          <li><a href="https://wa.me/263777831863" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl transition hover:text-primary"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-navy"><MessageCircle className="size-5" aria-hidden="true" /></span><span className="text-sm font-bold text-navy">WhatsApp support</span></a></li>
        </ul>
      </section>

      <section className="bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border/80 bg-card p-3 shadow-card md:p-4">
            <div className="mb-3 px-1"><h2 className="text-sm font-extrabold text-navy">Start with what your home needs</h2><p className="mt-0.5 text-xs text-muted-foreground">Search reviewed worker profiles in a few taps. No account needed.</p></div>
            <SearchBar />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow="Find the right fit" title="Browse by job category" description="Start with the skills your home needs." action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">See all categories <ArrowRight className="size-4" /></Link>} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {HOME_CATEGORIES.map((item) => (
            <Link key={item.key} to="/workers" search={{ category: item.category }} className="reveal group overflow-hidden rounded-2xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card motion-reduce:transform-none">
              <ImageSlot photo={CATEGORY_PHOTOS[item.key] ?? null} width={600} height={400} className="aspect-[3/2] w-full" />
              <span className="flex items-center justify-between gap-2 p-3.5 sm:p-4">
                <span className="text-sm font-extrabold text-navy sm:text-base">{item.label}</span>
                <ArrowRight className="size-4 shrink-0 text-primary transition group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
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
