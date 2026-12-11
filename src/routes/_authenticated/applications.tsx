import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, BriefcaseBusiness, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/empty-state";
import { FormError, errorMessage, inputClass } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { myJobApplicationsQuery } from "@/lib/marketplace.queries";
import { updateJobApplicationStatus } from "@/lib/job-posts.functions";

export const Route = createFileRoute("/_authenticated/applications")({
  loader: ({ context }) => context.queryClient.ensureQueryData(myJobApplicationsQuery),
  head: () => ({ meta: [...meta("Applications — HomeStaff Zimbabwe", "Track job applications and manage applicants.").meta, { name: "robots", content: "noindex" }] }),
  component: ApplicationsPage,
});

type Application = {
  id: string; job_id: string; status: string; cover_message: string; employer_note: string;
  created_at: string; updated_at: string; job_title: string; city: string; suburb: string;
  salary_currency?: string; salary_min?: number | null; salary_max?: number | null;
  arrangement?: string; applicant_id?: string; worker_id?: string | null;
};
const labels: Record<string,string> = {
  submitted: "Submitted", under_review: "Under review", shortlisted: "Shortlisted",
  interview: "Interview", hired: "Hired", unsuccessful: "Unsuccessful",
};
const stages = ["submitted", "under_review", "shortlisted", "interview", "hired"];

function ApplicationsPage() {
  const { data } = useSuspenseQuery(myJobApplicationsQuery);
  const qc = useQueryClient();
  const update = useServerFn(updateJobApplicationStatus);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [clientReady, setClientReady] = useState(false);
  const [savedApplicationId, setSavedApplicationId] = useState<string | null>(null);
  useEffect(() => { setClientReady(true); }, []);
  const applicant = data.applicant as Application[];
  const employer = data.employer as Application[];
  async function change(event: FormEvent<HTMLFormElement>, item: Application) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    setBusy(item.id); setError(null); setSavedApplicationId(null);
    try {
      await update({ data: {
        application_id: item.id,
        status: String(fd.get("status")) as "under_review" | "shortlisted" | "interview" | "hired" | "unsuccessful",
        employer_note: String(fd.get("employer_note") ?? ""),
      } });
      setSavedApplicationId(item.id);
      await qc.invalidateQueries({ queryKey: ["my-job-applications"] });
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(null); }
  }
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-primary"><ClipboardList className="size-4" /> Job activity</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy">Applications</h1>
      <p className="mt-2 text-sm text-muted-foreground">Track the jobs you have applied for and review people who have applied to your vacancies.</p>
      <div className="mt-8"><FormError error={error} /></div>
      <section className="mt-7">
        <h2 className="text-xl font-extrabold text-navy">My applications <span className="text-sm font-semibold text-muted-foreground">({applicant.length})</span></h2>
        {applicant.length === 0 ? <div className="mt-4"><EmptyState icon={BriefcaseBusiness} title="You have not applied for any jobs yet"><p>Browse approved vacancies and sign in to apply.</p><Link to="/jobs" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Browse jobs <ArrowRight className="size-4" /></Link></EmptyState></div> : (
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {applicant.map((item) => {
              const current = Math.max(0, stages.indexOf(item.status));
              return <article key={item.id} className="rounded-2xl border border-border bg-card p-5">
                <h3 className="text-lg font-bold text-navy">{item.job_title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.suburb ? item.suburb + ", " : ""}{item.city}</p>
                <p className="mt-3 text-sm font-semibold text-primary">{labels[item.status] ?? item.status}</p>
                <ol className="mt-4 grid grid-cols-5 gap-1" aria-label="Application progress">
                  {stages.map((stage, index) => <li key={stage} className="text-center"><span className={`mx-auto block h-1.5 rounded-full ${index <= current ? "bg-primary" : "bg-border"}`} /><span className="mt-2 block text-[10px] leading-3 text-muted-foreground">{labels[stage]}</span></li>)}
                </ol>
                {item.employer_note && <p className="mt-4 rounded-lg bg-surface-muted p-3 text-sm"><strong>Employer note:</strong> {item.employer_note}</p>}
                <p className="mt-3 text-xs text-muted-foreground">Applied {new Date(item.created_at).toLocaleDateString("en-GB")}</p>
              </article>;
            })}
          </div>
        )}
      </section>
      <section className="mt-12">
        <h2 className="text-xl font-extrabold text-navy">Applicants to my vacancies <span className="text-sm font-semibold text-muted-foreground">({employer.length})</span></h2>
        {employer.length === 0 ? <div className="mt-4"><EmptyState icon={ClipboardList} title="No applicants yet"><p>When job seekers apply to your approved vacancies, their applications will appear here.</p><Link to="/post-job" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Post a vacancy <ArrowRight className="size-4" /></Link></EmptyState></div> : (
          <div className="mt-4 space-y-4">
            {employer.map((item) => <article key={item.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-navy">{item.job_title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.suburb ? item.suburb + ", " : ""}{item.city} · Received {new Date(item.created_at).toLocaleDateString("en-GB")}</p></div><span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-navy">{labels[item.status] ?? item.status}</span></div>
              {item.cover_message && <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">{item.cover_message}</p>}
              <form onSubmit={(event) => void change(event, item)} className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-[200px_1fr_auto] sm:items-end">
                <label className="block text-xs font-bold text-navy">Update status<select name="status" defaultValue={item.status === "submitted" ? "under_review" : item.status} className={inputClass + " mt-1"}><option value="under_review">Under review</option><option value="shortlisted">Shortlisted</option><option value="interview">Interview</option><option value="hired">Hired</option><option value="unsuccessful">Unsuccessful</option></select></label>
                <label className="block text-xs font-bold text-navy">Note to applicant<textarea name="employer_note" defaultValue={item.employer_note ?? ""} maxLength={1500} rows={2} className={inputClass + " mt-1"} placeholder="Optional update or next steps" /></label>
                <div className="flex flex-col items-start gap-2"><Button type="submit" disabled={busy === item.id || !clientReady}>{!clientReady ? "Preparing…" : busy === item.id ? "Saving…" : "Save update"}</Button>{savedApplicationId === item.id && <p role="status" className="text-xs font-semibold text-primary">Applicant update saved.</p>}</div>
              </form>
            </article>)}
          </div>
        )}
      </section>
    </main>
  );
}
