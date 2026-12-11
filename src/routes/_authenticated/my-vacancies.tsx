import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BriefcaseBusiness, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/empty-state";
import { meta } from "@/components/site/page";
import { myJobPostsQuery } from "@/lib/marketplace.queries";

export const Route = createFileRoute("/_authenticated/my-vacancies")({
  loader: ({ context }) => context.queryClient.ensureQueryData(myJobPostsQuery),
  head: () => ({ meta: [...meta("My vacancies — HomeStaff Zimbabwe", "Manage and track your posted vacancies.").meta, { name: "robots", content: "noindex" }] }),
  component: MyVacanciesPage,
});

const statusStyle: Record<string,string> = {
  pending: "bg-amber-100 text-amber-900",
  approved: "bg-emerald-100 text-emerald-900",
  rejected: "bg-red-100 text-red-900",
  closed: "bg-surface-muted text-muted-foreground",
};

function MyVacanciesPage() {
  const { data: jobs } = useSuspenseQuery(myJobPostsQuery);
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><BriefcaseBusiness className="size-4" /> Employer dashboard</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy">My vacancies</h1>
      <p className="mt-2 text-sm text-muted-foreground">Track the review status of every vacancy you have submitted.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Button asChild><Link to="/post-job">Post another vacancy <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/applications">View applicants</Link></Button><Button asChild variant="outline"><Link to="/billing">Promote / Boost a vacancy</Link></Button></div>
      {jobs.length === 0 ? <div className="mt-8"><EmptyState icon={BriefcaseBusiness} title="You have not posted a vacancy yet"><p>Submit your first vacancy. It will be reviewed before appearing publicly.</p></EmptyState></div> : (
        <div className="mt-8 space-y-4">
          {jobs.map((job) => <article key={job.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><h2 className="text-lg font-extrabold text-navy">{job.title}</h2><p className="mt-1 text-sm text-muted-foreground">{job.suburb ? job.suburb + ", " : ""}{job.city} · Submitted {new Date(job.created_at).toLocaleDateString("en-GB")}</p></div>
              <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyle[job.status] ?? "bg-surface-muted text-navy"}`}><Clock3 className="mr-1 inline size-3.5" />{job.status.replace("_", " ")}</span>
            </div>
            {job.admin_note && <p className="mt-4 rounded-lg bg-surface-muted p-3 text-sm leading-6"><strong>HomeStaff note:</strong> {job.admin_note}</p>}
            {job.status === "approved" && <p className="mt-3 text-xs font-semibold text-primary">Your vacancy is visible in public job listings.</p>}
            {job.status === "pending" && <p className="mt-3 text-xs text-muted-foreground">Your vacancy is waiting for administrator review.</p>}
            {job.status === "rejected" && <p className="mt-3 text-xs text-muted-foreground">Please read the administrator note before submitting a revised vacancy.</p>}
            {job.status === "approved" && <Link to="/jobs/$jobId" params={{ jobId: job.id }} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">View public listing <ArrowRight className="size-4" /></Link>}
          </article>)}
        </div>
      )}
    </main>
  );
}
