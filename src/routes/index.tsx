import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, BedDouble, Building2, ClipboardCheck, House, MessageCircle, Search, ShieldCheck, ShoppingBag, Sparkles, UserPlus, Users, Wrench } from "lucide-react";
import { ImageSlot } from "@/components/site/image-slot";
import { CATEGORY_PHOTOS, HERO_PHOTO } from "@/lib/site-images";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SearchBar } from "@/components/site/search-bar";
import { WorkerCard } from "@/components/site/worker-card";
import { meta } from "@/components/site/page";
import { HowItWorks } from "@/components/site/how-it-works";
import { SectionHeading } from "@/components/site/section-heading";
import { EmptyState } from "@/components/site/empty-state";
import { marketplaceQuery, publicJobPostsQuery } from "@/lib/marketplace.queries";
import { useLanguage } from "@/lib/language";
import { CATEGORIES, CATEGORY_GROUPS } from "@/lib/workers";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => Promise.all([context.queryClient.ensureQueryData(marketplaceQuery), context.queryClient.ensureQueryData(publicJobPostsQuery)]),
  head: () => meta("Find Trusted Domestic Workers in Zimbabwe — HomeStaff Zimbabwe", "Find trusted maids, nannies, cooks, caregivers and housekeepers across Zimbabwe, or create a free profile to find your next employer."),
  pendingComponent: HomeLoading,
  component: Index,
});

function HomeLoading() {
  return (
    <div aria-busy="true" aria-label="Loading HomeStaff homepage" className="min-h-[calc(100svh-4.5rem)] bg-background">
      <section className="flex min-h-[34rem] items-center bg-navy px-4 py-16 sm:px-6 md:min-h-[38rem] lg:px-8">
        <div className="mx-auto w-full max-w-7xl animate-pulse">
          <div className="h-6 w-44 rounded-full bg-white/15" />
          <div className="mt-7 h-10 max-w-2xl rounded-lg bg-white/15 sm:h-14" />
          <div className="mt-3 h-10 max-w-xl rounded-lg bg-white/15 sm:h-14" />
          <div className="mt-6 h-5 max-w-lg rounded bg-white/10" />
          <div className="mt-3 h-5 max-w-md rounded bg-white/10" />
          <div className="mt-9 flex flex-wrap gap-3">
            <div className="h-12 w-44 rounded-xl bg-gold/70" />
            <div className="h-12 w-44 rounded-xl border border-white/20 bg-white/10" />
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl animate-pulse px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-7 w-64 rounded bg-muted" />
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <div key={index} className="h-28 rounded-2xl bg-muted" />)}
        </div>
      </section>
    </div>
  );
}

const HOME_CATEGORIES = [
  { key: "maid", label: "Maid / Housekeeper", category: "maid" },
  { key: "nanny", label: "Nanny", category: "nanny" },
  { key: "cook", label: "Cook", category: "cook" },
  { key: "gardener", label: "Gardener", category: "gardener" },
  { key: "caregiver", label: "Caregiver", category: "caregiver" },
  { key: "housekeeper", label: "House Manager", category: "house_manager" },
] as const;

function Index() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { data: jobs } = useSuspenseQuery(publicJobPostsQuery);
  const { t } = useLanguage();
  const featured = data.workers.filter((worker) => worker.listing !== "free").slice(0, 3);
  const recent = [...data.workers].sort((a, b) => a.registeredDaysAgo - b.registeredDaysAgo).slice(0, 4);

  return (
    <>
      <section className="relative isolate flex min-h-[500px] items-center overflow-hidden bg-hero-gradient text-navy-foreground md:min-h-[600px]">
        {HERO_PHOTO && (
          <>
            <ImageSlot photo={HERO_PHOTO} width={1600} height={900} priority className="!absolute inset-0 z-0 size-full" captionClassName="bottom-3 right-3" />
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-forest-deep/95 via-forest-deep/75 to-forest-deep/35" aria-hidden="true" />
          </>
        )}
        <div className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy-foreground/10 px-3 py-1.5 text-xs font-bold text-gold">
              <ShieldCheck className="size-3.5" aria-hidden="true" /> {t("hero.eyebrow")}
            </span>
            <h1 className="mt-5 text-[2.15rem] font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              {t("hero.title1")} <span className="text-gold">{t("hero.title2")}</span> {t("hero.title3")}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-navy-foreground/80 md:text-lg">
              {t("hero.description")}
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Link to="/workers" className="inline-flex h-13 min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-7 text-sm font-extrabold tracking-wide text-forest-deep shadow-lg transition hover:-translate-y-0.5 hover:brightness-105">
                  <Search className="size-4" aria-hidden="true" /> {t("hero.findWorkers")}
                </Link>
                <Link to="/auth" search={{ next: "account" }} className="text-center text-xs font-semibold text-navy-foreground underline decoration-navy-foreground/50 underline-offset-4 hover:text-gold-soft">Already have an employer or worker account? Sign in</Link>
              </div>
              <div className="flex flex-col gap-2">
                <Link to="/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-navy-foreground/40 bg-navy-foreground/10 px-7 text-sm font-extrabold tracking-wide text-navy-foreground transition hover:-translate-y-0.5 hover:bg-navy-foreground/20">
                  <UserPlus className="size-4" aria-hidden="true" /> {t("hero.findJobs")}
                </Link>
                <Link to="/auth" search={{ next: "account" }} className="text-center text-xs font-semibold text-navy-foreground underline decoration-navy-foreground/50 underline-offset-4 hover:text-gold-soft">Already registered? Sign in to your worker account</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card">
        <ul className="mx-auto grid max-w-7xl gap-3 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <li className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><BadgeCheck className="size-5" aria-hidden="true" /></span><span className="text-sm font-bold text-navy">{t("trust.reviewed")}</span></li>
          <li className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><ClipboardCheck className="size-5" aria-hidden="true" /></span><span className="text-sm font-bold text-navy">{t("trust.approved")}</span></li>
          <li><a href="https://wa.me/263777831863" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl transition hover:text-primary"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-navy"><MessageCircle className="size-5" aria-hidden="true" /></span><span className="text-sm font-bold text-navy">{t("trust.whatsapp")}</span></a></li>
        </ul>
      </section>

      <section className="bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-border/80 bg-card p-3 shadow-card md:p-4">
            <div className="mb-3 px-1"><h2 className="text-sm font-extrabold text-navy">{t("search.title")}</h2><p className="mt-0.5 text-xs text-muted-foreground">{t("search.description")}</p></div>
            <SearchBar />
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card py-10 md:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">More from HomeStaff</p><h2 className="mt-2 text-2xl font-extrabold text-navy md:text-3xl">More than finding home staff</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Explore buying, selling and renting property, hotels, household products and home services in one place.</p></div>
            <Link to="/explore" className="inline-flex h-11 items-center gap-2 self-start rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground sm:self-auto">Explore all services <ArrowRight className="size-4" /></Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              { title: "Buy, sell & rent property", icon: House, href: "/rentals" },
              { title: "Book a hotel", icon: BedDouble, href: "/accommodation" },
              { title: "Buy & sell", icon: ShoppingBag, href: "/marketplace" },
              { title: "Home services", icon: Wrench, href: "/home-services" },
            ].map((item) => <Link key={item.title} to={item.href} className="group flex min-h-24 items-center gap-3 rounded-2xl border border-border bg-surface-muted p-4 transition hover:border-primary/40 hover:bg-primary-soft"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card text-primary"><item.icon className="size-5" /></span><span className="text-sm font-extrabold text-navy">{item.title}</span><ArrowRight className="ml-auto size-4 shrink-0 text-primary transition group-hover:translate-x-0.5" /></Link>)}
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-2xl bg-navy p-5 text-white sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-extrabold">Have a property, hotel, household item or home service to advertise?</p><p className="mt-1 text-sm text-white/75">Create your listing directly on HomeStaff. Listings are reviewed before publication.</p></div>
            <Link to="/list" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep">Create a listing <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow={t("categories.eyebrow")} title={t("categories.title")} description={t("categories.description")} action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">{t("categories.all")} <ArrowRight className="size-4" /></Link>} />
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
        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {CATEGORY_GROUPS.map((group) => (
            <div key={group} className="rounded-2xl border border-border bg-surface-muted p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-navy">{group}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {CATEGORIES.filter((item) => item.group === group).map((item) => (
                  <Link key={item.id} to="/workers" search={{ category: item.id }} className="rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-navy transition hover:border-primary hover:bg-primary-soft">{item.label}</Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-surface-muted py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={t("featured.eyebrow")} title={t("featured.title")} description={t("featured.description")} action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">{t("featured.viewAll")} <ArrowRight className="size-4" /></Link>} />
          {featured.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}</div> : <EmptyState icon={Sparkles} title="Featured profiles are coming soon"><p>Paid boosts activate only after payment is confirmed. Browse all approved workers to find your next household helper.</p><Link to="/workers" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Browse approved workers <ArrowRight className="size-4" /></Link></EmptyState>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow={t("jobs.eyebrow")} title={t("jobs.title")} description={t("jobs.description")} action={<Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">Find a job <ArrowRight className="size-4" /></Link>} />
        {jobs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.slice(0, 3).map((job) => (
              <article key={job.id} className="rounded-2xl border border-border bg-card p-5 transition hover:border-primary/40 hover:shadow-card">
                <p className="text-xs font-bold uppercase tracking-wide text-primary">{job.category.replaceAll("_", " ")}</p>
                <h3 className="mt-2 text-lg font-extrabold text-navy">{job.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{job.suburb ? job.suburb + ", " : ""}{job.city}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{job.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-navy">
                  <span className="rounded-lg bg-surface-muted px-2.5 py-1.5 capitalize">{job.employment_type.replaceAll("_", " ")}</span>
                  <span className="rounded-lg bg-primary-soft px-2.5 py-1.5">{job.salary_min == null && job.salary_max == null ? "Salary negotiable" : `${job.salary_currency} ${job.salary_min ?? "—"}–${job.salary_max ?? "—"}`}</span>
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <Link to="/jobs/$jobId" params={{ jobId: job.id }} className="inline-flex items-center gap-1 text-sm font-bold text-primary">View vacancy <ArrowRight className="size-4" /></Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={Sparkles} title="No approved vacancies yet">
            <p>New vacancies will appear here as soon as they are approved by HomeStaff.</p>
          </EmptyState>
        )}
      </section>

      <section className="border-y border-border bg-surface-muted py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={t("recent.eyebrow")} title={t("recent.title")} description={t("recent.description")} action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">View all <ArrowRight className="size-4" /></Link>} />
          {recent.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{recent.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}</div> : <EmptyState icon={Users} title="Your profile could be next"><p>Registration is free. Submit your details and our team will review your profile before it appears publicly.</p><Link to="/register" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy hover:border-primary">{t("cta.button")} <ArrowRight className="size-4" /></Link></EmptyState>}
        </div>
      </section>

      <HowItWorks />
      <Trust />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-6 rounded-3xl bg-primary p-7 text-primary-foreground md:grid-cols-[1fr_auto] md:items-center md:p-10">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-gold-soft">{t("cta.eyebrow")}</p><h2 className="mt-2 text-2xl font-extrabold md:text-3xl">{t("cta.title")}</h2><p className="mt-2 max-w-lg text-sm leading-6 text-primary-foreground/85">{t("cta.description")}</p></div>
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
