import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { ArrowLeft, BriefcaseBusiness, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, inputClass, FormError, errorMessage } from "@/components/site/forms";
import { createJobPost } from "@/lib/job-posts.functions";
import { CATEGORIES } from "@/lib/workers";

export const Route = createFileRoute("/_authenticated/post-job")({
  head: () => ({ meta: [{ title: "Post a vacancy — HomeStaff Zimbabwe" }, { name: "robots", content: "noindex" }] }),
  component: PostJobPage,
});

function PostJobPage() {
  const submit = useServerFn(createJobPost);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(event.currentTarget);
    const numberOrNull = (key: string) => {
      const value = String(fd.get(key) ?? "").trim();
      return value === "" ? null : Number(value);
    };
    try {
      await submit({ data: {
        title: String(fd.get("title") ?? ""),
        category: String(fd.get("category") ?? ""),
        city: String(fd.get("city") ?? ""),
        suburb: String(fd.get("suburb") ?? ""),
        salary_min: numberOrNull("salary_min"),
        salary_max: numberOrNull("salary_max"),
        salary_currency: String(fd.get("salary_currency") ?? "USD") as "USD" | "ZiG",
        arrangement: String(fd.get("arrangement") ?? "either") as "live_in" | "live_out" | "either",
        employment_type: String(fd.get("employment_type") ?? "full_time") as "full_time" | "part_time" | "temporary",
        description: String(fd.get("description") ?? ""),
        requirements: String(fd.get("requirements") ?? ""),
        application_deadline: String(fd.get("application_deadline") ?? "") || null,
      } });
      setSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      event.currentTarget.reset();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (submitted) return (
    <main className="mx-auto max-w-2xl px-4 py-14">
      <div className="rounded-2xl border border-border p-7 text-center">
        <CheckCircle2 className="mx-auto size-12 text-primary" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">Vacancy submitted for review</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Your vacancy is now <strong>Pending</strong>. It will only appear publicly after HomeStaff approves it.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => setSubmitted(false)}>Post another vacancy</Button>
          <Button asChild variant="outline"><Link to="/my-vacancies">My vacancies</Link></Button>
          <Button asChild variant="outline"><Link to="/jobs">View job listings</Link></Button>
        </div>
      </div>
    </main>
  );
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4" /> Back to jobs</Link>
      <div className="mt-5 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary"><BriefcaseBusiness className="size-6" /></span>
        <div><p className="text-xs font-bold uppercase tracking-wider text-primary">For employers</p><h1 className="text-3xl font-extrabold text-navy">Post a vacancy</h1></div>
      </div>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">Provide clear details about the household role. Every vacancy is checked by an administrator before it is published.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5 rounded-2xl border border-border p-5 sm:p-7">
        <FormError error={error} />
        <Field label="Job title"><input name="title" required minLength={5} maxLength={100} placeholder="e.g. Live-in nanny" className={inputClass} /></Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Job category"><select name="category" required className={inputClass}><option value="">Choose category</option>{CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}</select></Field>
          <Field label="Employment type"><select name="employment_type" className={inputClass}><option value="full_time">Full-time</option><option value="part_time">Part-time</option><option value="temporary">Temporary</option></select></Field>
          <Field label="City / town"><input name="city" required maxLength={80} placeholder="Harare" className={inputClass} /></Field>
          <Field label="Suburb / area"><input name="suburb" maxLength={80} placeholder="Borrowdale (optional)" className={inputClass} /></Field>
          <Field label="Living arrangement"><select name="arrangement" className={inputClass}><option value="either">Live-in or live-out</option><option value="live_in">Live-in</option><option value="live_out">Live-out</option></select></Field>
          <Field label="Salary currency"><select name="salary_currency" className={inputClass}><option value="USD">USD</option><option value="ZiG">ZiG</option></select></Field>
          <Field label="Minimum salary (optional)"><input name="salary_min" type="number" min="0" step="0.01" className={inputClass} /></Field>
          <Field label="Maximum salary (optional)"><input name="salary_max" type="number" min="0" step="0.01" className={inputClass} /></Field>
        </div>
        <Field label="Job description" hint="Describe the duties, working hours and household expectations."><textarea name="description" required minLength={30} maxLength={3000} rows={5} className={inputClass} /></Field>
        <Field label="Requirements" hint="Experience, references, skills or other requirements (optional)."><textarea name="requirements" maxLength={2000} rows={4} className={inputClass} /></Field>
        <Field label="Application deadline (optional)"><input name="application_deadline" type="date" min={new Date().toISOString().slice(0,10)} className={inputClass} /></Field>
        <div className="rounded-lg bg-primary-soft p-4 text-sm text-navy">Your vacancy will be saved as <strong>Pending</strong>. It will not be visible to the public until an administrator approves it.</div>
        <Button type="submit" disabled={busy} className="w-full">{busy ? "Submitting…" : "Submit vacancy for approval"}</Button>
      </form>
    </main>
  );
}
