import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BriefcaseBusiness, Eye, Heart, SearchX } from "lucide-react";
import { useState } from "react";
import { PageHeader, meta } from "@/components/site/page";
import { EmptyState } from "@/components/site/empty-state";
import { CATEGORIES, LOCATIONS } from "@/lib/workers";
import { publicJobPostsQuery } from "@/lib/marketplace.queries";

export const Route = createFileRoute("/jobs")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicJobPostsQuery),
  head: () => meta("Find a domestic job in Zimbabwe — HomeStaff Zimbabwe", "Browse approved household vacancies across Zimbabwe."),
  component: JobsPage,
});

function JobsPage() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  if (pathname.startsWith("/jobs/")) return <Outlet />;
  const { data: jobs } = useSuspenseQuery(publicJobPostsQuery);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const filtered = jobs.filter((job) =>
    (!category || job.category === category) &&
    (!city || job.city === city) &&
    `${job.title} ${job.city} ${job.suburb} ${job.description}`.toLowerCase().includes(search.toLowerCase())
  );
  return (
    <>
      <PageHeader eyebrow="For job seekers" title="Find your next household role">
        Browse approved vacancies alongside clearly labelled launch-preview examples. Sample adverts cannot receive applications.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Opportunities</p><h2 className="mt-2 text-2xl font-extrabold text-navy">Vacancies & launch previews <span className="text-base font-semibold text-muted-foreground">({filtered.length})</span></h2></div>
          <Link to="/post-job" className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Post a vacancy <ArrowRight className="size-4" /></Link>
        </div>
        <div className="mb-7 grid gap-3 rounded-2xl border border-border bg-card p-4 md:grid-cols-[1fr_220px_180px]">
          <input aria-label="Search vacancies" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search job title, area or duties" className="h-11 rounded-lg border border-input bg-background px-3 text-sm" />
          <select aria-label="Filter by category" value={category} onChange={(e) => setCategory(e.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 text-sm"><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>
          <select aria-label="Filter by city" value={city} onChange={(e) => setCity(e.target.value)} className="h-11 rounded-lg border border-input bg-background px-3 text-sm"><option value="">All locations</option>{[...new Set([...LOCATIONS, ...jobs.map((j) => j.city)])].sort().map((c) => <option key={c} value={c}>{c}</option>)}</select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={SearchX} title={jobs.length === 0 ? "No approved vacancies yet" : "No matching vacancies"}>
            <p>{jobs.length === 0 ? "New employer vacancies will appear here as soon as HomeStaff approves them. While you wait, create a free worker profile so employers can discover you." : "Try another search or clear one of your filters."}</p>
            {jobs.length === 0 && <Link to="/register" className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground">Create my free worker profile <ArrowRight className="ml-2 size-4" /></Link>}
          </EmptyState>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((job) => (
              <article key={job.id} className={`relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm transition-[border-color,box-shadow] hover:border-primary/40 hover:shadow-card ${job.isPromoted ? "live-card border-primary/30" : ""}`}>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide text-primary">{CATEGORIES.find((c) => c.id === job.category)?.short ?? job.category}{job.isPromoted && <span className="rounded-full bg-gold-soft px-2 py-1 text-[10px] font-extrabold text-navy">Featured</span>}{job.isShowcase && <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-extrabold text-amber-900">Launch showcase — illustrative</span>}</p><h3 className="mt-1 text-xl font-extrabold text-navy">{job.title}</h3><p className="mt-1 text-sm text-muted-foreground">{job.suburb ? job.suburb + ", " : ""}{job.city}</p></div>
                  <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold capitalize text-navy">{job.employment_type.replace("_", " ")}</span>
                </div>
                <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">{job.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-navy">
                  <span className="rounded-lg bg-surface-muted px-2.5 py-1.5 capitalize">{job.arrangement.replaceAll("_", " ")}</span>
                  <span className="rounded-lg bg-surface-muted px-2.5 py-1.5">{job.salary_min == null && job.salary_max == null ? "Salary negotiable" : job.salary_min != null && job.salary_max != null ? `${job.salary_currency} ${job.salary_min}–${job.salary_max}` : job.salary_min != null ? `${job.salary_currency} ${job.salary_min}+` : `Up to ${job.salary_currency} ${job.salary_max}`}</span>
                  <span className="rounded-lg bg-surface-muted px-2.5 py-1.5">Deadline: {job.application_deadline ?? "Not specified"}</span>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><Eye className="size-3.5" />Views: {job.views}</span><span className="inline-flex items-center gap-1"><Heart className="size-3.5" />Likes: {job.likes}</span><span className="inline-flex items-center gap-1"><BriefcaseBusiness className="size-3.5" />Applications: {job.applications}</span></div>
                  {job.isShowcase ? <span className="text-xs font-bold text-amber-800">Sample advert — applications disabled</span> : <Link to="/vacancy/$jobId" params={{ jobId: job.id }} search={{ jobId: job.id, intent: undefined }} className="inline-flex items-center gap-1 text-sm font-bold text-primary">View job <ArrowRight className="size-4" /></Link>}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
