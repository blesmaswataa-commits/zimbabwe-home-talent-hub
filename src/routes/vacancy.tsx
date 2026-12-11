import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BriefcaseBusiness, CalendarDays, Eye, Heart, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/site/empty-state";
import { meta } from "@/components/site/page";
import { publicJobPostsQuery } from "@/lib/marketplace.queries";
import { recordPublicJobView, submitJobApplication, getJobInteractionState, toggleJobLike, toggleJobSave } from "@/lib/job-posts.functions";
import { CATEGORIES } from "@/lib/workers";
import { supabase } from "@/integrations/supabase/client";
import { startConversation } from "@/lib/marketplace.functions";

export const Route = createFileRoute("/vacancy")({
  validateSearch: (search: Record<string, unknown>) => ({ jobId: typeof search["jobId"] === "string" ? search["jobId"] : "", intent: search["intent"] === "message" ? "message" as const : undefined }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicJobPostsQuery),
  head: () => meta("Vacancy details — HomeStaff Zimbabwe", "Review an approved household vacancy on HomeStaff Zimbabwe."),
  component: JobDetailPage,
});

function JobDetailPage() {
  const { jobId, intent } = Route.useSearch();
  const navigate = useNavigate();
  const createConversation = useServerFn(startConversation);
  const [signedIn, setSignedIn] = useState(false);
  const [clientReady, setClientReady] = useState(false);
  const [chatBusy, setChatBusy] = useState(false);
  const autoMessageStarted = useRef(false);
  const { data: jobs } = useSuspenseQuery(publicJobPostsQuery);
  const job = jobs.find((item) => item.id === jobId);
  const recordView = useServerFn(recordPublicJobView);
  const readInteraction = useServerFn(getJobInteractionState);
  const likeJob = useServerFn(toggleJobLike);
  const saveJob = useServerFn(toggleJobSave);
  const apply = useServerFn(submitJobApplication);
  const [coverMessage, setCoverMessage] = useState("");
  const [applicationError, setApplicationError] = useState<string | null>(null);
  const [applied, setApplied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(job?.likes ?? 0);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [interactionBusy, setInteractionBusy] = useState(false);
  const visibleJobId = job?.id;
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setSignedIn(!!data.user); });
    // Keep the server-rendered form disabled until React has hydrated and attached its submit handler.
    setClientReady(true);
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (!signedIn || intent !== "message" || !job || autoMessageStarted.current) return;
    autoMessageStarted.current = true;
    setChatBusy(true);
    void createConversation({ data: { targetType: "vacancy", targetId: job.id } })
      .then(() => navigate({ to: "/inbox" }))
      .catch((e) => setSaveError(e instanceof Error ? e.message : "Could not open chat. Please use Message employer to try again."))
      .finally(() => setChatBusy(false));
  }, [signedIn, intent, job, createConversation, navigate]);
  useEffect(() => {
    if (!visibleJobId) return;
    void recordView({ data: { id: visibleJobId } }).catch(() => undefined);
    void readInteraction({ data: { job_id: visibleJobId } }).then((state) => {
      setLiked(state.liked); setSaved(state.saved);
    }).catch(() => undefined);
    setLikeCount(job?.likes ?? 0);
  }, [visibleJobId, recordView, readInteraction, job?.likes]);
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
          <span className="inline-flex items-center gap-1"><Heart className="size-4" />{likeCount} likes</span>
          <span>{job.applications} applications</span>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button type="button" variant="outline" disabled={interactionBusy} onClick={async () => {
            setInteractionBusy(true); setSaveError(null);
            try { const result = await likeJob({ data: { job_id: job.id } }); setLiked(result.liked); setLikeCount((count) => Math.max(0, count + (result.liked ? 1 : -1))); }
            catch { setSaveError("Sign in to like or save this vacancy."); }
            finally { setInteractionBusy(false); }
          }}><Heart className={liked ? "fill-current" : ""} /> {liked ? "Liked" : "Like"} ({likeCount})</Button>
          <Button type="button" variant="outline" disabled={interactionBusy} onClick={async () => {
            setInteractionBusy(true); setSaveError(null);
            try { const result = await saveJob({ data: { job_id: job.id } }); setSaved(result.saved); }
            catch { setSaveError("Sign in to like or save this vacancy."); }
            finally { setInteractionBusy(false); }
          }}><Bookmark className={saved ? "fill-current" : ""} /> {saved ? "Saved" : "Save job"}</Button>
          {signedIn ? <Button type="button" variant="outline" disabled={chatBusy} onClick={async () => { setChatBusy(true); try { await createConversation({ data: { targetType: "vacancy", targetId: job.id } }); await navigate({ to: "/inbox" }); } catch (e) { setSaveError(e instanceof Error ? e.message : "Could not open chat."); } finally { setChatBusy(false); } }}><MessageCircle /> {chatBusy ? "Opening chat…" : "Message employer"}</Button> : <Button asChild variant="outline"><Link to="/auth" search={{ jobId: job.id, intent: "message" }}><MessageCircle /> Sign in to message</Link></Button>}
          {saveError && <p role="alert" className="text-xs text-destructive">{saveError} <Link to="/auth" search={{ jobId: job.id }} className="font-bold underline">Sign in</Link>.</p>}
        </div>
        <div className="mt-7 rounded-xl bg-primary-soft p-4">
          <h2 className="font-bold text-navy">Interested in this vacancy?</h2>
          {applied ? <p role="status" className="mt-2 text-sm font-semibold text-primary">Your application has been submitted. You can track its progress in your Applications dashboard.</p> : <>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Send a short message to the employer. You must be signed in to apply. Never pay a recruitment fee to submit an application.</p>
            <form className="mt-4 space-y-3" onSubmit={async (event: FormEvent<HTMLFormElement>) => {
              event.preventDefault(); setSubmitting(true); setApplicationError(null);
              try { await apply({ data: { job_id: job.id, worker_id: null, cover_message: coverMessage } }); setApplied(true); window.scrollTo({ top: 0, behavior: "smooth" }); }
              catch (e) { setApplicationError(e instanceof Error ? e.message : "Unable to submit your application."); }
              finally { setSubmitting(false); }
            }}>
              <textarea value={coverMessage} onChange={(event) => setCoverMessage(event.target.value)} maxLength={2000} rows={4} placeholder="Introduce yourself and briefly explain why you are suitable (optional)." className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              {applicationError && <p role="alert" className="text-sm text-destructive">{applicationError} <Link to="/auth" search={{ jobId: job.id }} className="font-bold underline">Sign in</Link> and return to this vacancy to apply.</p>}
              <Button type="submit" disabled={submitting || !clientReady}>{!clientReady ? "Preparing…" : submitting ? "Submitting…" : "Submit application"} <ArrowRight className="size-4" /></Button>
            </form>
          </>}
        </div>
      </article>
    </main>
  );
}
