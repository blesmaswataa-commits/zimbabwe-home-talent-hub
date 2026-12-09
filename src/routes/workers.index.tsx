import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bookmark, SearchX, SlidersHorizontal } from "lucide-react";
import { useState, type ReactNode } from "react";
import { marketplaceQuery } from "@/lib/marketplace.queries";
import { Button } from "@/components/ui/button";
import { useShortlist } from "@/lib/shortlist";
import { WorkerCard } from "@/components/site/worker-card";
import { meta } from "@/components/site/page";
import { SearchBar } from "@/components/site/search-bar";
import { EmptyState } from "@/components/site/empty-state";
import { AVAILABILITY_LABEL, CATEGORIES, LOCATIONS, searchWorkers } from "@/lib/workers";
import { useLanguage } from "@/lib/language";

type Search = { category?: string; location?: string; maxSalary?: number; minExperience?: number; availability?: string };

const str = (value: unknown) => (typeof value === "string" && value ? value : undefined);
const num = (value: unknown) => { const number = Number(value); return value !== undefined && value !== "" && Number.isFinite(number) ? number : undefined; };

export const Route = createFileRoute("/workers/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  validateSearch: (search: Record<string, unknown>): Search => {
    const output: Search = {};
    const category = str(search["category"]), location = str(search["location"]), availability = str(search["availability"]);
    const maxSalary = num(search["maxSalary"]), minExperience = num(search["minExperience"]);
    if (category) output.category = category;
    if (location) output.location = location;
    if (availability) output.availability = availability;
    if (maxSalary !== undefined) output.maxSalary = maxSalary;
    if (minExperience !== undefined) output.minExperience = minExperience;
    return output;
  },
  head: () => meta("Find trusted domestic workers in Zimbabwe — HomeStaff Zimbabwe", "Search reviewed maids, nannies, cooks, gardeners, caregivers and house managers by location, salary, experience and availability."),
  component: WorkersPage,
});

const selectClass = "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm font-medium text-navy outline-hidden focus:border-primary";

function WorkersPage() {
  const { t } = useLanguage();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { ids } = useShortlist();
  const results = searchWorkers(data.workers, search);
  const locations = [...new Set([...LOCATIONS, ...data.workers.map((worker) => worker.city)])].sort();
  const activeCount = Object.keys(search).length;
  const set = (key: keyof Search, value: string) => navigate({ to: ".", search: (previous) => { const next = { ...previous }; delete next[key]; return value ? { ...next, [key]: key === "maxSalary" || key === "minExperience" ? Number(value) : value } : next; } });

  const filters = (
    <div className="space-y-5">
      <Field label={t("workers.category")}><select className={selectClass} value={search.category ?? ""} onChange={(event) => set("category", event.target.value)}><option value="">{t("workers.allCategories")}</option>{CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}</select></Field>
      <Field label={t("workers.location")}><select className={selectClass} value={search.location ?? ""} onChange={(event) => set("location", event.target.value)}><option value="">{t("workers.allZimbabwe")}</option>{locations.map((location) => <option key={location} value={location}>{location}</option>)}</select></Field>
      <Field label={t("workers.maxSalary")}><select className={selectClass} value={search.maxSalary ?? ""} onChange={(event) => set("maxSalary", event.target.value)}><option value="">{t("workers.anySalary")}</option>{[150, 200, 250, 300, 400].map((value) => <option key={value} value={value}>Up to ${value}</option>)}</select></Field>
      <Field label={t("workers.experience")}><select className={selectClass} value={search.minExperience ?? ""} onChange={(event) => set("minExperience", event.target.value)}><option value="">{t("workers.anyExperience")}</option>{[1, 3, 5, 10].map((value) => <option key={value} value={value}>{value}+ years</option>)}</select></Field>
      <Field label={t("workers.availability")}><select className={selectClass} value={search.availability ?? ""} onChange={(event) => set("availability", event.target.value)}><option value="">{t("workers.anyTime")}</option>{Object.entries(AVAILABILITY_LABEL).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></Field>
      {activeCount > 0 && <Link to="/workers" className="block text-center text-sm font-bold text-primary hover:underline">{t("workers.clearFilters")}</Link>}
    </div>
  );

  return (
    <>
      <section className="border-b border-border bg-surface-muted"><div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8"><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-primary"><span className="h-px w-5 bg-gold" />{t("workers.marketplace")}</p><h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-navy md:text-4xl">{t("workers.title")}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">{t("workers.description")}</p><div className="mt-7 max-w-4xl"><SearchBar initialCategory={search.category} initialLocation={search.location} /></div></div></section>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-muted-foreground"><strong className="text-navy">{results.length}</strong> {results.length === 1 ? "worker" : "workers"} found{activeCount > 0 ? " " + t("workers.withFilters") : ""}</p><Link to="/shortlist" className="inline-flex items-center gap-2 text-sm font-bold text-primary"><Bookmark className="size-4" />{t("workers.shortlist")} ({ids.length})</Link></div>
        <div className="mt-6 grid gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">
          <aside>
            <Button variant="outline" onClick={() => setShowFilters((value) => !value)} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-border font-bold text-navy lg:hidden" aria-expanded={showFilters}><SlidersHorizontal className="size-4" /> {t("workers.filters")}{activeCount > 0 && ` (${activeCount})`}</Button>
            <div className={`${showFilters ? "mt-4 block" : "hidden"} rounded-2xl border border-border bg-card p-5 lg:sticky lg:top-24 lg:mt-0 lg:block`}><div className="mb-5 hidden items-center gap-2 border-b border-border pb-4 lg:flex"><SlidersHorizontal className="size-4 text-primary" /><h2 className="font-extrabold text-navy">{t("workers.refine")}</h2></div>{filters}</div>
          </aside>
          <section aria-live="polite">
            {results.length === 0 ? <EmptyState icon={SearchX} title={data.workers.length === 0 ? t("workers.noApproved") : t("workers.noMatches")}><p>{data.workers.length === 0 ? t("workers.emptyApproved") : t("workers.emptyMatches")}</p>{data.workers.length === 0 && <Link to="/register" className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Create your free worker profile</Link>}{activeCount > 0 && <Link to="/workers" className="mt-5 inline-flex h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy">{t("workers.clearFilters")}</Link>}</EmptyState> : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{results.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}</div>}
          </section>
        </div>
      </div>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className="mb-2 block text-xs font-bold text-navy">{label}</span>{children}</label>;
}
