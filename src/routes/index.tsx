import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, BadgeCheck, BedDouble, BriefcaseBusiness, Building2, ClipboardCheck, House, MessageCircle, Search, ShieldCheck, ShoppingBag, Sparkles, Sprout, Users, Wrench } from "lucide-react";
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
  head: () => meta("HomeStaff Zimbabwe — Your Home, Your Work, Your Marketplace", "Find household workers and jobs, discover home-service professionals, explore property and accommodation, and buy or sell across Zimbabwe."),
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

const CATEGORY_GROUP_STYLES = {
  "Household care": {
    icon: House,
    subtitle: "Everyday help around the home",
    accent: "from-emerald-500/15 via-emerald-500/5 to-transparent",
    iconStyle: "bg-emerald-100 text-emerald-800",
    countStyle: "bg-emerald-100 text-emerald-800",
    borderStyle: "hover:border-emerald-300",
  },
  "Household operations": {
    icon: ShieldCheck,
    subtitle: "Reliable support for your household",
    accent: "from-blue-500/15 via-blue-500/5 to-transparent",
    iconStyle: "bg-blue-100 text-blue-800",
    countStyle: "bg-blue-100 text-blue-800",
    borderStyle: "hover:border-blue-300",
  },
  "Property & skilled trades": {
    icon: Wrench,
    subtitle: "Maintenance, repairs and skilled work",
    accent: "from-amber-500/15 via-amber-500/5 to-transparent",
    iconStyle: "bg-amber-100 text-amber-800",
    countStyle: "bg-amber-100 text-amber-800",
    borderStyle: "hover:border-amber-300",
  },
  "Real estate professionals": {
    icon: Building2,
    subtitle: "Property experts for every move",
    accent: "from-violet-500/15 via-violet-500/5 to-transparent",
    iconStyle: "bg-violet-100 text-violet-800",
    countStyle: "bg-violet-100 text-violet-800",
    borderStyle: "hover:border-violet-300",
  },
} as const;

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
    <div className="homestaff-public-home">
      <section className="homestaff-hero-motion relative isolate overflow-hidden bg-hero-gradient text-navy-foreground">
        {HERO_PHOTO && (
          <>
            <ImageSlot photo={HERO_PHOTO} width={1600} height={900} priority className="!absolute inset-0 z-0 size-full" captionClassName="bottom-3 right-3" />
            <div className="absolute inset-0 z-10 bg-gradient-to-br from-forest-deep/95 via-forest-deep/85 to-forest-deep/65" aria-hidden="true" />
          </>
        )}
        <div className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-2 z-30 flex justify-center px-4" aria-hidden="true">
          <div className="relative flex w-full max-w-3xl items-center justify-around before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-white/45">
            {["bg-red-400", "bg-amber-300", "bg-emerald-300", "bg-sky-300", "bg-red-400", "bg-amber-300", "bg-emerald-300", "bg-sky-300", "bg-red-400"].map((light, index) => (
              <span key={index} className={`relative z-10 size-2.5 rounded-full border border-white/60 shadow-[0_0_10px_currentColor] motion-safe:animate-pulse ${light} ${index % 2 === 0 ? " [animation-delay:180ms]" : " [animation-delay:650ms]"}`} />
            ))}
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          {["left-[12%] top-16", "left-[28%] top-28", "left-[46%] top-12", "left-[62%] top-24", "left-[78%] top-14", "left-[91%] top-32"].map((position, index) => (
            <span key={index} className={`absolute ${position} size-1.5 rounded-full bg-white/80 shadow-[0_0_8px_rgba(255,255,255,0.8)] motion-safe:animate-bounce ${index % 2 === 0 ? "[animation-duration:2.8s]" : "[animation-duration:3.6s]"} ${index * 150}ms`} />
          ))}
        </div>
        <div className="pointer-events-none absolute right-4 top-12 z-20 flex flex-col items-center drop-shadow-[0_3px_8px_rgba(0,0,0,0.35)] sm:right-8" aria-hidden="true">
          <span className="text-4xl leading-none sm:text-5xl">🎄</span>
          <span className="mt-0.5 rounded-full border border-white/25 bg-white/15 px-2 py-0.5 text-[9px] font-bold tracking-wide text-white backdrop-blur-sm">Merry Christmas</span>
        </div>
        <div className="homestaff-hero-ring pointer-events-none absolute -right-28 top-12 z-10 size-80 rounded-full border border-white/10" aria-hidden="true" />
        <div className="homestaff-hero-ring pointer-events-none absolute -right-12 top-28 z-10 size-48 rounded-full border border-white/10" aria-hidden="true" />
        <div className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:px-8 lg:py-24">
          <div className="max-w-2xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-3.5 py-2 text-xs font-bold tracking-wide text-gold shadow-sm backdrop-blur-sm">
              <ShieldCheck className="size-4" aria-hidden="true" /> {t("hero.eyebrow")}
            </span>
            <h1 className="mt-6 space-y-1 text-[2.35rem] font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.65rem]">
              <span className="homestaff-hero-title-line homestaff-hero-title-one block">{t("hero.title1")}</span>
              <span className="homestaff-hero-title-line homestaff-hero-title-two block">{t("hero.title2")}</span>
              <span className="homestaff-hero-title-line homestaff-hero-title-three block text-gold">{t("hero.title3")}</span>
            </h1>
            <p className="homestaff-hero-tagline mt-5 max-w-xl text-base leading-7 text-white/90 sm:text-lg sm:leading-8">
              {t("hero.description")}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to="/list" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-extrabold text-forest-deep shadow-lg transition hover:-translate-y-0.5 hover:brightness-105">
                <ShoppingBag className="size-4" aria-hidden="true" /> Post a listing
              </Link>
              <Link to="/explore" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-extrabold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15">
                <Search className="size-4" aria-hidden="true" /> Explore marketplace
              </Link>
              <Link to="/auth" search={{ next: "post-job" }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/10 px-6 py-3 text-sm font-extrabold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15">
                <BriefcaseBusiness className="size-4" aria-hidden="true" /> Post a vacancy
              </Link>
              <Link to="/auth" search={{ next: "register" }} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 py-3 text-sm font-bold text-white/95 backdrop-blur-sm transition hover:bg-white/15">
                <Users className="size-4" aria-hidden="true" /> Register as a worker
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/75">
              <span className="inline-flex items-center gap-2"><BadgeCheck className="size-4 text-gold" /> Search across every category</span>
              <span className="inline-flex items-center gap-2"><House className="size-4 text-gold" /> Across Zimbabwe</span>
            </div>
          </div>

          <div className="w-full lg:pl-2">
            <div className="rounded-[1.75rem] border border-white/60 bg-white p-4 text-navy shadow-[0_24px_80px_-24px_rgba(0,0,0,0.55)] sm:p-6">
              <div className="mb-5 flex items-start gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><Search className="size-6" aria-hidden="true" /></span>
                <div><p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">HomeStaff marketplace</p><h2 className="mt-1 text-xl font-extrabold tracking-tight text-navy sm:text-2xl">Find what you need</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Jobs, workers, property, stays, services and more across Zimbabwe.</p></div>
              </div>
              <SearchBar />
              
            </div>
            <p className="mt-4 text-center text-xs font-medium text-white/70">A simpler way to find help, work and services in Zimbabwe.</p>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-card py-10 md:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Explore HomeStaff" title="One platform. Six ways to get things done." description="Find the people, services, places and products you need across Zimbabwe." />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { title: "Workers", description: "Find household staff", href: "/workers", icon: Users, tone: "from-emerald-600 via-emerald-700 to-teal-950", glow: "bg-emerald-300" },
              { title: "Jobs", description: "Discover opportunities", href: "/jobs", icon: BriefcaseBusiness, tone: "from-blue-600 via-indigo-700 to-blue-950", glow: "bg-sky-300" },
              { title: "Property", description: "Buy, rent or sell", href: "/rentals", icon: Building2, tone: "from-amber-500 via-orange-600 to-rose-900", glow: "bg-amber-200" },
              { title: "Accommodation", description: "Hotels and lodges", href: "/accommodation", icon: BedDouble, tone: "from-violet-600 via-purple-700 to-indigo-950", glow: "bg-violet-300" },
              { title: "Buy & Sell", description: "Shop and advertise", href: "/marketplace", icon: ShoppingBag, tone: "from-orange-500 via-red-600 to-rose-950", glow: "bg-orange-200" },
              { title: "Home Services", description: "Find local professionals", href: "/home-services", icon: Wrench, tone: "from-cyan-600 via-teal-700 to-slate-950", glow: "bg-cyan-200" },
            ].map((item) => <Link key={item.title} to={item.href} className={`live-tile group relative isolate flex h-[180px] min-h-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${item.tone} p-3.5 text-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-[190px] sm:p-4`}>
              <span className={`pointer-events-none absolute -right-7 -top-7 size-28 rounded-full ${item.glow} opacity-20 blur-2xl`} />
              <item.icon className="pointer-events-none absolute -bottom-3 -right-3 size-28 rotate-[-12deg] text-white/[0.10] transition duration-500 group-hover:rotate-0 group-hover:scale-110" strokeWidth={1.2} aria-hidden="true" />
              <span className="relative grid size-16 place-items-center rounded-2xl border border-white/35 bg-white/15 shadow-lg ring-1 ring-white/10 sm:size-[72px]">
                <item.icon className="size-9 text-white drop-shadow-sm sm:size-10" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="relative block pr-1">
                <span className="block text-sm font-extrabold tracking-wide sm:text-base">{item.title}</span>
                <span className="mt-0.5 block text-xs leading-4 text-white/85">{item.description}</span>
              </span>
              <span className="absolute right-3.5 top-3.5 grid size-7 place-items-center rounded-full border border-white/30 bg-white/10 transition group-hover:translate-x-0.5 group-hover:bg-white/20"><ArrowRight className="size-4" /></span>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow={t("categories.eyebrow")} title={t("categories.title")} description={t("categories.description")} action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">{t("categories.all")} <ArrowRight className="size-4" /></Link>} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
          {HOME_CATEGORIES.map((item) => (
            <Link key={item.key} to="/workers" search={{ category: item.category }} className="reveal group overflow-hidden rounded-2xl border border-border bg-card transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-card motion-reduce:transform-none">
              <ImageSlot photo={CATEGORY_PHOTOS[item.key] ?? null} width={600} height={400} className="aspect-[3/2] w-full" />
              <span className="flex items-center justify-between gap-2 bg-emerald-700 p-3.5 text-white sm:p-4">
                <span className="text-sm font-extrabold text-white sm:text-base">{item.label}</span>
                <ArrowRight className="size-4 shrink-0 text-white transition group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {CATEGORY_GROUPS.map((group) => {
            const style = CATEGORY_GROUP_STYLES[group];
            const GroupIcon = style.icon;
            const items = CATEGORIES.filter((item) => item.group === group);
            return (
              <section key={group} className={`group relative isolate overflow-hidden rounded-3xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-6 ${style.borderStyle}`}>
                <div aria-hidden="true" className={`pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br ${style.accent}`} />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid size-12 shrink-0 place-items-center rounded-2xl shadow-sm ${style.iconStyle}`}>
                      <GroupIcon className="size-6" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold tracking-tight text-navy sm:text-lg">{group}</h3>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">{style.subtitle}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums ${style.countStyle}`}>{items.length} roles</span>
                </div>
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {items.map((item) => (
                    <Link key={item.id} to="/workers" search={{ category: item.id }} className="group/link flex min-h-11 items-center justify-between gap-2 rounded-xl border border-emerald-700 bg-emerald-700 px-3 py-2.5 text-xs font-bold text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition hover:border-emerald-800 hover:bg-emerald-800 hover:text-white hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm">
                      <span>{item.label}</span>
                      <ArrowUpRight className="size-4 shrink-0 text-white/80 transition group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-white" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                  <span className="text-[11px] font-semibold text-muted-foreground">Browse available professionals</span>
                  <Link to="/workers" className="inline-flex items-center gap-1 text-xs font-extrabold text-primary hover:underline">View all <ArrowRight className="size-3.5" /></Link>
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {featured.length > 0 && <section className="border-y border-border bg-surface-muted py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={t("featured.eyebrow")} title={t("featured.title")} description={t("featured.description")} action={<Link to="/workers" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">{t("featured.viewAll")} <ArrowRight className="size-4" /></Link>} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{featured.map((worker) => <WorkerCard key={worker.id} worker={worker} motion />)}</div>
        </div>
      </section>}

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <SectionHeading eyebrow={t("jobs.eyebrow")} title={t("jobs.title")} description={t("jobs.description")} action={<Link to="/jobs" className="inline-flex items-center gap-1 text-sm font-bold text-primary hover:underline">Find a job <ArrowRight className="size-4" /></Link>} />
        {jobs.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {jobs.slice(0, 3).map((job) => (
              <article key={job.id} className="live-card group relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-emerald-800 bg-emerald-700 text-white shadow-sm transition duration-300 hover:border-emerald-900 hover:bg-emerald-800 hover:shadow-xl">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-br from-white/15 via-white/5 to-transparent" />
                <div className="flex items-center justify-between gap-3 px-5 pt-5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-white">
                    <BriefcaseBusiness className="size-3.5" aria-hidden="true" /> {job.category.replaceAll("_", " ")}
                  </span>
                  <span className={job.isShowcase ? "inline-flex shrink-0 items-center rounded-full bg-amber-100 px-2.5 py-1.5 text-[10px] font-extrabold text-amber-900" : "inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold text-emerald-100"}>
                    {job.isShowcase ? "Launch showcase — illustrative" : <><span className="size-1.5 rounded-full bg-emerald-500" /> Reviewed listing</>}
                  </span>
                </div>
                <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
                  <h3 className="text-xl font-extrabold tracking-tight text-white transition group-hover:text-emerald-100">{job.title}</h3>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-100">
                    <span className="grid size-7 place-items-center rounded-lg bg-white/15 text-white"><Building2 className="size-3.5" aria-hidden="true" /></span>
                    {job.suburb ? job.suburb + ", " : ""}{job.city}
                  </p>
                  <p className="mt-4 line-clamp-3 text-sm leading-6 text-emerald-50">{job.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold capitalize text-white">{job.employment_type.replaceAll("_", " ")}</span>
                    <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white">{job.salary_min == null && job.salary_max == null ? "Salary negotiable" : job.salary_min != null && job.salary_max != null ? `${job.salary_currency} ${job.salary_min}–${job.salary_max}` : job.salary_min != null ? `${job.salary_currency} ${job.salary_min}+` : `Up to ${job.salary_currency} ${job.salary_max}`}</span>
                  </div>
                  <div className="mt-auto pt-6">
                    {job.isShowcase ? <span className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-amber-100 px-4 py-2.5 text-sm font-bold text-amber-900">Sample advert — applications disabled</span> : <Link to="/vacancy" search={{ jobId: job.id, intent: undefined }} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-extrabold text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">View vacancy <ArrowRight className="size-4 transition group-hover:translate-x-1" /></Link>}
                  </div>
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
          {recent.length > 0 ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{recent.map((worker) => <WorkerCard key={worker.id} worker={worker} green />)}</div> : <EmptyState icon={Users} title="Your profile could be next"><p>Registration is free. Submit your details and our team will review your profile before it appears publicly.</p><Link to="/register" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy hover:border-primary">{t("cta.button")} <ArrowRight className="size-4" /></Link></EmptyState>}
        </div>
      </section>

      <section className="border-y border-border bg-surface-muted py-12 md:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Practical tools" title="Make better home and service decisions" description="Free tools to prepare quotations, compare offers and check important details before committing." />
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { title: "Build a quotation", text: "Prepare a clear itemised quote for a customer.", href: "/quote-builder", icon: ClipboardCheck },
              { title: "Compare quotations", text: "Review up to five offers side by side.", href: "/quote-compare", icon: Search },
              { title: "Deal Adviser", text: "Check costs, terms, deposits and questions to ask.", href: "/deal-adviser", icon: ShieldCheck },
            ].map((tool) => <Link key={tool.href} to={tool.href} className="live-card rounded-2xl border border-emerald-800 bg-emerald-700 p-5 text-white shadow-sm transition hover:bg-emerald-800 hover:shadow-card">
              <tool.icon className="size-6 text-emerald-100" /><h3 className="mt-3 font-extrabold text-white">{tool.title}</h3><p className="mt-2 text-sm leading-6 text-emerald-50">{tool.text}</p><span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-white">Open tool <ArrowRight className="size-4" /></span>
            </Link>)}
          </div>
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
    </div>
  );
}

function Trust() {
  const items = [
    { icon: BadgeCheck, title: "Listing reviewed", text: "We check listing content and photos against our publication rules. This does not automatically verify a person’s identity or qualifications." },
    { icon: ShieldCheck, title: "Identity checked", text: "An identity-check label is shown only when HomeStaff staff have actually checked the relevant identity evidence." },
    { icon: ClipboardCheck, title: "Qualifications verified", text: "Professional credentials or references are marked verified only after the relevant evidence has been checked. Always make your own checks before hiring or paying." },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <SectionHeading eyebrow="Trust & safety" title="Know what each trust label means" description="A listing review is not the same as an identity check or professional qualification verification. Check references, meet safely and agree on duties, prices and terms before committing." />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((item) => <div key={item.title} className="rounded-2xl border border-border bg-card p-5"><span className="grid size-10 place-items-center rounded-xl bg-gold-soft text-navy"><item.icon className="size-5" /></span><h3 className="mt-4 font-extrabold text-navy">{item.title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{item.text}</p></div>)}
      </div>
      <div className="mt-6 rounded-2xl border border-amber-300/70 bg-amber-50 p-5 text-amber-950">
        <h3 className="font-extrabold">A few checks can protect you</h3>
        <p className="mt-2 text-sm leading-6">Never pay someone simply to secure a job. For property, view it and independently check ownership before paying a deposit. For services and marketplace purchases, confirm the provider, price, scope and written agreement first.</p>
      </div>
    </section>
  );
}
