import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Baby, ChefHat, Flower2, HeartHandshake, Home, Search, ShieldCheck, Sparkles, UserPlus, Wrench } from "lucide-react";
import { SearchBar } from "@/components/site/search-bar";
import { WorkerCard } from "@/components/site/worker-card";
import { meta } from "@/components/site/page";
import { HowItWorks } from "@/components/site/how-it-works";
import { CATEGORIES } from "@/lib/workers";
import { useSuspenseQuery } from "@tanstack/react-query";
import { marketplaceQuery } from "@/lib/marketplace.queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => meta("HomeStaff Zimbabwe — Find trusted household workers", "Find trusted maids, nannies, cooks, gardeners and caregivers across Zimbabwe, or register to find your next employer."),
  component: Index,
});

const CAT_ICONS = { maid: Home, nanny: Baby, cook: ChefHat, gardener: Flower2, caregiver: HeartHandshake, assistant: Wrench } as const;

function SectionTitle({ eyebrow, title, link }: { eyebrow: string; title: string; link?: boolean }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy md:text-3xl">{title}</h2>
      </div>
      {link && (
        <Link to="/workers" className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline sm:inline-flex">
          View all <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

function Index() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const featured = data.workers.filter((w) => w.listing !== "free").slice(0, 3);
  const recent = [...data.workers].sort((a, b) => a.registeredDaysAgo - b.registeredDaysAgo).slice(0, 4);
  return (
    <>
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_right,var(--primary-soft),transparent_60%)]">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 md:pb-20 md:pt-20">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-navy">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Every profile reviewed before it goes live
          </span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-navy md:text-6xl">
            Find the Right Household Worker in <span className="text-primary">Zimbabwe</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">Find trusted household workers. Find your next employer.</p>
          <div className="mt-8 max-w-3xl"><SearchBar /></div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link to="/workers" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-navy px-6 font-semibold text-navy-foreground hover:bg-navy/90">
              <Search className="h-4 w-4" /> Find a Worker
            </Link>
            <Link to="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 font-semibold text-navy hover:border-primary">
              <UserPlus className="h-4 w-4" /> Register as a Worker
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle eyebrow="Categories" title="Browse by job type" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => {
            const Icon = CAT_ICONS[c.id];
            return (
              <Link key={c.id} to="/workers" search={{ category: c.id }} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition hover:border-primary hover:shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary"><Icon className="h-5 w-5" /></span>
                <span className="text-sm font-semibold leading-snug text-navy">{c.label}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-secondary/60 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <SectionTitle eyebrow="Featured" title="Featured workers" link />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((w) => <WorkerCard key={w.id} worker={w} />)}
            {featured.length === 0 && <p className="text-muted-foreground">Featured profiles will appear here after approval and confirmed payment.</p>}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <SectionTitle eyebrow="New on HomeStaff" title="Recently registered" link />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recent.map((w) => <WorkerCard key={w.id} worker={w} />)}
          {recent.length === 0 && <p className="text-muted-foreground">Be among the first workers on HomeStaff Zimbabwe. Registration is now open.</p>}
        </div>
        <Link to="/workers" className="mt-6 flex h-12 items-center justify-center rounded-xl border border-border font-semibold text-navy sm:hidden">View all workers</Link>
      </section>

      <HowItWorks />
      <Trust />

      <section className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-6 rounded-3xl bg-primary p-8 text-primary-foreground md:grid-cols-[1fr_auto] md:items-center md:p-12">
          <div>
            <h2 className="text-2xl font-extrabold md:text-3xl">Looking for work?</h2>
            <p className="mt-2 max-w-lg text-primary-foreground/85">Create a free profile and let families across Zimbabwe find you. Boost your profile to appear at the top.</p>
          </div>
          <Link to="/register" className="inline-flex h-12 items-center justify-center rounded-xl bg-background px-6 font-semibold text-navy">Register as a Worker</Link>
        </div>
      </section>
    </>
  );
}

function Trust() {
  const items = [
    { icon: BadgeCheck, title: "Reviewed profiles", text: "Every worker profile is checked by our team before it appears on the site." },
    { icon: ShieldCheck, title: "Report concerns", text: "Report any suspicious listing. We investigate and remove fraudulent profiles." },
    { icon: Sparkles, title: "Safety tips", text: "Always meet in a safe place, check references and confirm ID before hiring." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-14">
      <SectionTitle eyebrow="Trust & safety" title="Your safety comes first" />
      <div className="grid gap-4 md:grid-cols-3">
        {items.map((t) => (
          <div key={t.title} className="flex gap-4 rounded-2xl border border-border p-5">
            <t.icon className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <h3 className="font-bold text-navy">{t.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{t.text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
