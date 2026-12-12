import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowRight, ClipboardList, Search, Users } from "lucide-react";
import { marketplaceQuery } from "@/lib/marketplace.queries";
import { CATEGORIES, LOCATIONS, AVAILABILITY_LABEL, type CategoryId } from "@/lib/workers";
import { WorkerCard } from "@/components/site/worker-card";
import { meta, PageHeader } from "@/components/site/page";

type Arrangement = "" | "live_in" | "live_out" | "either";
type Availability = "" | "immediate" | "two_weeks" | "one_month";

export const Route = createFileRoute("/hire")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => meta("Find me a household worker — HomeStaff Zimbabwe", "Tell HomeStaff what help you need and find suitable approved household-worker profiles across Zimbabwe."),
  component: HirePage,
});

const householdCategories = CATEGORIES.filter((item) => ["Household care", "Household operations"].includes(item.group));
const fieldClass = "mt-2 h-12 w-full rounded-xl border border-input bg-background px-3 text-sm text-navy outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/15";

function HirePage() {
  const { data } = useSuspenseQuery(marketplaceQuery);
  const [category, setCategory] = useState<CategoryId | "">("");
  const [location, setLocation] = useState("");
  const [arrangement, setArrangement] = useState<Arrangement>("");
  const [availability, setAvailability] = useState<Availability>("");
  const [budget, setBudget] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const matches = useMemo(() => data.workers.filter((worker) =>
    (!category || worker.category === category) &&
    (!location || worker.city === location) &&
    (!arrangement || worker.arrangement === arrangement || worker.arrangement === "either") &&
    (!availability || worker.availability === availability ||
      (availability === "one_month" && worker.availability === "two_weeks") ||
      (availability === "one_month" && worker.availability === "immediate")) &&
    (!budget || worker.salary <= Number(budget))
  ), [data.workers, category, location, arrangement, availability, budget]);

  const reset = () => {
    setCategory(""); setLocation(""); setArrangement(""); setAvailability(""); setBudget(""); setSubmitted(false);
  };

  return (
    <>
      <PageHeader eyebrow="Guided hiring" title="Let HomeStaff help you find a worker">
        Tell us what kind of help you need. We'll search approved public profiles and show workers who best fit your requirements.
      </PageHeader>
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:py-12">
        <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><ClipboardList className="size-5" /></span>
            <div><h2 className="text-xl font-extrabold text-navy">Your hiring requirements</h2><p className="mt-1 text-sm text-muted-foreground">Complete what you know. You can leave any field open.</p></div>
          </div>
          <form onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }} className="space-y-5">
            <label className="block text-sm font-bold text-navy">1. What type of help do you need?
              <select className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value as CategoryId | "")}>
                <option value="">Any household role</option>
                {householdCategories.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold text-navy">2. Where do you need the worker?
              <select className={fieldClass} value={location} onChange={(event) => setLocation(event.target.value)}>
                <option value="">Anywhere in Zimbabwe</option>
                {[...new Set([...LOCATIONS, ...data.workers.map((worker) => worker.city)])].sort().map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </label>
            <fieldset><legend className="text-sm font-bold text-navy">3. What work arrangement do you prefer?</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {[["", "No preference"], ["live_in", "Live-in"], ["live_out", "Live-out"]].map(([value, label]) => <label key={value} className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm ${arrangement === value ? "border-primary bg-primary/5 font-bold text-primary" : "border-border"}`}><input type="radio" name="arrangement" value={value} checked={arrangement === value} onChange={() => setArrangement(value as Arrangement)} />{label}</label>)}
              </div>
            </fieldset>
            <label className="block text-sm font-bold text-navy">4. When should they be available?
              <select className={fieldClass} value={availability} onChange={(event) => setAvailability(event.target.value as Availability)}>
                <option value="">Any availability</option>
                {Object.entries(AVAILABILITY_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label className="block text-sm font-bold text-navy">5. Maximum monthly salary (optional)
              <select className={fieldClass} value={budget} onChange={(event) => setBudget(event.target.value)}>
                <option value="">No budget limit specified</option>
                {[100, 150, 200, 250, 300, 400, 500].map((value) => <option key={value} value={value}>Up to ${value} USD per month</option>)}
              </select>
            </label>
            <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-extrabold text-primary-foreground shadow-sm transition hover:brightness-105"><Search className="size-4" /> Find matching workers</button>
          </form>
        </section>

        <aside className="space-y-4">
          <div className="rounded-3xl bg-forest-deep p-6 text-white">
            <Users className="size-8 text-gold" />
            <h2 className="mt-4 text-lg font-extrabold">Prefer to choose yourself?</h2>
            <p className="mt-2 text-sm leading-6 text-white/80">Browse approved worker profiles, compare experience and salary expectations, and contact candidates directly.</p>
            <Link to="/workers" className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-gold hover:underline">Browse all workers <ArrowRight className="size-4" /></Link>
          </div>
          <div className="rounded-2xl border border-border bg-surface-muted p-5">
            <h3 className="font-bold text-navy">How matching works</h3>
            <ol className="mt-3 space-y-2 text-sm leading-6 text-muted-foreground">
              <li>1. Tell us your requirements.</li>
              <li>2. We filter approved profiles already on HomeStaff.</li>
              <li>3. Review suitable workers and contact them to discuss the role.</li>
            </ol>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Matches are based on the information in public profiles. HomeStaff does not guarantee availability, suitability or employment.</p>
          </div>
        </aside>
      </main>

      {submitted && <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-extrabold uppercase tracking-wider text-primary">Your results</p><h2 className="mt-1 text-2xl font-extrabold text-navy">{matches.length} matching {matches.length === 1 ? "worker" : "workers"}</h2><p className="mt-1 text-sm text-muted-foreground">Based on your selected requirements.</p></div>
          <button type="button" onClick={reset} className="text-sm font-bold text-primary hover:underline">Start again</button>
        </div>
        {matches.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{matches.map((worker) => <WorkerCard key={worker.id} worker={worker} />)}</div> : <div className="rounded-2xl border border-border bg-surface-muted p-6 text-center"><h3 className="font-bold text-navy">No exact matches yet</h3><p className="mt-2 text-sm text-muted-foreground">Try removing one requirement or browse all approved workers. New profiles appear after review and approval.</p><div className="mt-4 flex flex-wrap justify-center gap-3"><button type="button" onClick={reset} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">Adjust requirements</button><Link to="/workers" className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold text-navy">Browse all workers</Link></div></div>}
      </section>}
    </>
  );
}
