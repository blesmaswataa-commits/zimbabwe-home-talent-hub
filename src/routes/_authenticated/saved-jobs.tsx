import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowRight, Bookmark, BriefcaseBusiness, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/empty-state";
import { meta } from "@/components/site/page";
import { mySavedJobsQuery } from "@/lib/marketplace.queries";
import { toggleJobSave } from "@/lib/job-posts.functions";

export const Route = createFileRoute("/_authenticated/saved-jobs")({
  loader: ({ context }) => context.queryClient.ensureQueryData(mySavedJobsQuery),
  head: () => ({ meta: [...meta("Saved jobs — HomeStaff Zimbabwe", "Your saved household vacancies.").meta, { name: "robots", content: "noindex" }] }),
  component: SavedJobsPage,
});

function SavedJobsPage() {
  const { data: jobs } = useSuspenseQuery(mySavedJobsQuery);
  const qc = useQueryClient();
  const toggle = useServerFn(toggleJobSave);
  const [busy, setBusy] = useState<string | null>(null);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><Bookmark className="size-4" /> Your shortlist</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy">Saved jobs</h1>
      <p className="mt-2 text-sm text-muted-foreground">Vacancies you saved to review or apply for later.</p>
      {jobs.length === 0 ? <div className="mt-7"><EmptyState icon={BriefcaseBusiness} title="No saved vacancies yet"><p>Save a vacancy from its details page and it will appear here.</p><Link to="/jobs" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Browse vacancies <ArrowRight className="size-4" /></Link></EmptyState></div> : (
        <div className="mt-7 grid gap-4 md:grid-cols-2">
          {jobs.map((job) => <article key={job.id} className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-extrabold text-navy">{job.title}</h2>
            <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-4" />{job.suburb ? job.suburb + ", " : ""}{job.city}</p>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{job.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild size="sm"><Link to="/jobs/$jobId" params={{ jobId: job.id }}>View vacancy <ArrowRight className="size-4" /></Link></Button>
              <Button size="sm" variant="outline" disabled={busy === job.id} onClick={async () => {
                setBusy(job.id);
                try { await toggle({ data: { job_id: job.id } }); await qc.invalidateQueries({ queryKey: ["my-saved-jobs"] }); }
                finally { setBusy(null); }
              }}>{busy === job.id ? "Removing…" : "Remove saved job"}</Button>
            </div>
          </article>)}
        </div>
      )}
    </main>
  );
}
