import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { marketplaceQuery } from "@/lib/marketplace.queries";
import { Button } from "@/components/ui/button";
import { useShortlist } from "@/lib/shortlist";
import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { WorkerCard } from "@/components/site/worker-card";
import { meta } from "@/components/site/page";
import { AVAILABILITY_LABEL, CATEGORIES, LOCATIONS, searchWorkers } from "@/lib/workers";

type Search = { category?: string; location?: string; maxSalary?: number; minExperience?: number; availability?: string };

const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);
const num = (v: unknown) => { const n = Number(v); return v !== undefined && v !== "" && Number.isFinite(n) ? n : undefined; };

export const Route = createFileRoute("/workers/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    const c = str(s["category"]), l = str(s["location"]), a = str(s["availability"]);
    const ms = num(s["maxSalary"]), me = num(s["minExperience"]);
    if (c) out.category = c; if (l) out.location = l; if (a) out.availability = a;
    if (ms !== undefined) out.maxSalary = ms; if (me !== undefined) out.minExperience = me;
    return out;
  },
  head: () => meta("Find household workers in Zimbabwe — HomeStaff Zimbabwe", "Search maids, nannies, cooks, gardeners and caregivers by location, salary, experience and availability."),
  component: WorkersPage,
});

const selectCls = "h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-navy outline-hidden focus:border-primary";

function WorkersPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [showFilters, setShowFilters] = useState(false);
  const { data } = useSuspenseQuery(marketplaceQuery);
  const { ids } = useShortlist();
  const results = searchWorkers(data.workers, search);
  const locations = [...new Set([...LOCATIONS, ...data.workers.map(w => w.city)])].sort();
  const set = (key: keyof Search, value: string) =>
    navigate({ to: ".", search: (prev) => { const n = { ...prev }; delete n[key]; return value ? { ...n, [key]: key === "maxSalary" || key === "minExperience" ? Number(value) : value } : n; } });
  const activeCount = Object.keys(search).length;

  const filters = (
    <div className="space-y-4">
      <Field label="Job category">
        <select className={selectCls} value={search.category ?? ""} onChange={(e) => set("category", e.target.value)}>
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </Field>
      <Field label="Location">
        <select className={selectCls} value={search.location ?? ""} onChange={(e) => set("location", e.target.value)}>
          <option value="">All of Zimbabwe</option>
          {locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </Field>
      <Field label="Maximum salary (USD/month)">
        <select className={selectCls} value={search.maxSalary ?? ""} onChange={(e) => set("maxSalary", e.target.value)}>
          <option value="">Any salary</option>
          {[150, 200, 250, 300, 400].map((v) => <option key={v} value={v}>Up to ${v}</option>)}
        </select>
      </Field>
      <Field label="Experience">
        <select className={selectCls} value={search.minExperience ?? ""} onChange={(e) => set("minExperience", e.target.value)}>
          <option value="">Any experience</option>
          {[1, 3, 5, 10].map((v) => <option key={v} value={v}>{v}+ years</option>)}
        </select>
      </Field>
      <Field label="Availability">
        <select className={selectCls} value={search.availability ?? ""} onChange={(e) => set("availability", e.target.value)}>
          <option value="">Any time</option>
          {Object.entries(AVAILABILITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </Field>
      {activeCount > 0 && (
        <Link to="/workers" className="block text-center text-sm font-semibold text-primary hover:underline">Clear all filters</Link>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">
      <h1 className="text-2xl font-extrabold tracking-tight text-navy md:text-3xl">Find household workers</h1>
      <div className="mt-2 flex flex-wrap justify-between gap-3"><p className="text-sm text-muted-foreground">Premium and featured profiles appear first.</p><Link to="/shortlist" className="text-sm font-semibold text-primary">My shortlist ({ids.length})</Link></div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside>
          <Button variant="outline" onClick={() => setShowFilters((s) => !s)} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-border font-semibold text-navy lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filters{activeCount > 0 && ` (${activeCount})`}
          </Button>
          <div className={`${showFilters ? "mt-4 block" : "hidden"} rounded-2xl border border-border p-5 lg:sticky lg:top-24 lg:mt-0 lg:block`}>{filters}</div>
        </aside>
        <section>
          <p className="mb-4 text-sm font-medium text-navy">{results.length} {results.length === 1 ? "worker" : "workers"} found</p>
          {results.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-10 text-center">
              <p className="font-semibold text-navy">No workers match these filters</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a nearby town or widen your salary range.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{results.map((w) => <WorkerCard key={w.id} worker={w} />)}</div>
          )}
        </section>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-muted-foreground">{label}</span>{children}</label>;
}
