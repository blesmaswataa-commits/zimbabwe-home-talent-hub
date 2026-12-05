import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CalendarDays, Eye, Heart, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/empty-state";
import { meta } from "@/components/site/page";
import { publicJobPostsQuery } from "@/lib/marketplace.queries";
import { recordPublicJobView, submitJobApplication } from "@/lib/job-posts.functions";
import { CATEGORIES } from "@/lib/workers";

export const Route = createFileRoute("/jobs/$jobId")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicJobPostsQuery),
  head: () => meta("Vacancy details — HomeStaff Zimbabwe", "Review an approved household vacancy on HomeStaff Zimbabwe."),
  component: JobDetailPage,
});

function JobDetailPage() {
  const { jobId } = Route.useParams();
  const { data: jobs } = useSuspenseQuery(publicJobPostsQuery);
  const recordView = useServerFn(recordPublicJobView);
  const apply = useServerFn(submitJobApplication);
  const [coverMessage, setCoverMessage] = useState("");
  const [applicationError, setApplicationError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const job = jobs.find((item) => item.id === jobId);
  const visibleJobId = job?.id;
  useEffect(() => {
    if (visibleJobId) void recordView({ data: { id: visibleJobId } }).catch(() => undefined);
  }, [visibleJobId, recordView]);
  if (!job) return (
    <main className="mx-auto max-w-3xl px-4 py-14">
      <EmptyState icon={BriefcaseBusiness} title="Vacancy not available">
        <p>This job may have expired or been closed by the employer.</p>
        <Link to="/jobs" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary"><ArrowLeft className="size-4" /> Back to vacancies</Link>
      </EmptyState>
    </main>
  );
  const category = CATEGORIES.find((item) => item.id === job.category)?.label ?? job.category;
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-bold text-primary"><ArrowLeft className="size-4" /> All vacancies</Link>
      <article className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{category}</p>
        <h1 className="mt-2 text-3xl font-extrabold text-navy">{job.title}</h1>
        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" />{job.suburb ? job.suburb + ", " : ""}{job.city}</span>
          <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness className="size-4" />{job.employment_type.replaceAll("_", " ")}</span>
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" />Deadline: {job.application_deadline ?? "Not specified"}</span>
        </div>
        <div className="mt-6 flex flex-wrap gap-2 text-sm font-semibold text-navy">
          <span className="rounded-lg bg-primary-soft px-3 py-2">{job.salary_min == null && job.salary_max == null ? "Salary negotiable" : `${job.salary_currency} ${job.salary_min ?? "—"}–${job.salary_max ?? "—"}`}</span>
          <span className="rounded-lg bg-surface-muted px-3 py-2 capitalize">{job.arrangement.replaceAll("_", " ")}</span>
        </div>
        <section className="mt-8"><h2 className="text-lg font-extrabold text-navy">Job description</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{job.description}</p></section>
        {job.requirements && <section className="mt-7"><h2 className="text-lg font-extrabold text-navy">Requirements</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">{job.requirements}</p></section>}
        <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-border pt-5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Eye className="size-4" />{job.views} views</span>
          <span className="inline-flex items-center gap-1"><Heart className="size-4" />{job.likes} likes</span>
          <span>{job.applications} applications</span>
        </div>
        <div className="mt-7 rounded-xl bg-primary-soft p-4">
          <h2 className="font-bold text-navy">Interested in this vacancy?</h2>
          {applied ? <p role="status" className="mt-2 text-sm font-semibold text-primary">Your application has been submitted. You can track its progress in your Applications dashboard.</p> : <>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Send a short message to the employer. You must be signed in to apply. Never pay a recruitment fee to submit an application.</p>
            <form className="mt-4 space-y-3" onSubmit={async (event: FormEvent<HTMLFormElement>) => {
              event.preventDefault(); setSubmitting(true); setApplicationError(null);
              try { await apply({ data: { job_id: job.id, worker_id: null, cover_message: coverMessage } }); setApplied(true); }
              catch (e) { setApplicationError(e instanceof Error ? e.message : "Unable to submit your application."); }
              finally { setSubmitting(false); }
            }}>
              <textarea value={coverMessage} onChange={(event) => setCoverMessage(event.target.value)} maxLength={2000} rows={4} placeholder="Introduce yourself and briefly explain why you are suitable (optional)." className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              {applicationError && <p role="alert" className="text-sm text-destructive">{applicationError} <Link to="/auth" search={{ next: "applications" }} className="font-bold underline">Sign in</Link> and return to this vacancy to apply.</p>}
              <Button type="submit" disabled={submitting}>{submitting ? "Submitting…" : "Submit application"} <ArrowRight className="size-4" /></Button>
            </form>
          </>}
        </div>
      </article>
    </main>
  );
}
