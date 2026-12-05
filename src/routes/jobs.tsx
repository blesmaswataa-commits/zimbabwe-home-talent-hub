import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, FileText, Search, ShieldCheck, UserPlus } from "lucide-react";
import { PageHeader, meta } from "@/components/site/page";
import { JobsEmpty } from "@/components/site/jobs-empty";
import { CATEGORIES } from "@/lib/workers";

export const Route = createFileRoute("/jobs")({
  head: () => meta("Find a domestic job in Zimbabwe — HomeStaff Zimbabwe", "Create a free domestic worker profile and discover household employment opportunities across Zimbabwe."),
  component: JobsPage,
});

function JobsPage() {
  return (
    <>
      <PageHeader eyebrow="For job seekers" title="Find your next household role">
        Your experience matters. Create a professional free profile and let families across Zimbabwe discover your skills.
      </PageHeader>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <section aria-labelledby="latest-jobs-title">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Opportunities</p><h2 id="latest-jobs-title" className="mt-2 text-2xl font-extrabold text-navy">Latest jobs</h2></div>
              <Link to="/post-job" className="hidden items-center gap-1 text-sm font-bold text-primary sm:inline-flex">Post a vacancy <ArrowRight className="size-4" /></Link>
            </div>
            <JobsEmpty />
            <div className="mt-8 rounded-2xl border border-border bg-surface p-5 md:p-6">
              <h3 className="font-extrabold text-navy">Looking for a particular kind of work?</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Choose your category when you register. Your profile will be searchable by employers looking for those skills.</p>
              <div className="mt-4 flex flex-wrap gap-2">{CATEGORIES.map((category) => <Link key={category.id} to="/register" className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-navy transition hover:border-primary hover:text-primary">{category.label}</Link>)}</div>
            </div>
          </section>
          <aside className="space-y-5">
            <div className="rounded-2xl bg-navy p-6 text-navy-foreground">
              <span className="grid size-11 place-items-center rounded-xl bg-gold text-navy"><UserPlus className="size-5" /></span>
              <h2 className="mt-5 text-xl font-extrabold">Get discovered by employers</h2>
              <p className="mt-2 text-sm leading-6 text-navy-foreground/70">A complete profile gives families the information they need to start a conversation.</p>
              <ul className="mt-5 space-y-3 text-sm text-navy-foreground/80">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />Free registration and listing</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />Show your experience and availability</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold" />Receive direct interview requests</li>
              </ul>
              <Link to="/register" className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground transition hover:bg-primary/90">Register as a Worker <ArrowRight className="size-4" /></Link>
            </div>
            <div className="rounded-2xl border border-border p-5">
              <ShieldCheck className="size-5 text-primary" />
              <h3 className="mt-3 font-bold text-navy">Your safety matters</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Never pay a fee to apply for a job. Check the employer, agree on terms in writing and tell someone you trust where you are going.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-primary-soft p-4"><FileText className="size-4 text-primary" /><p className="mt-2 text-xs font-semibold text-navy">Add your CV privately</p></div>
              <div className="rounded-xl bg-gold-soft p-4"><Search className="size-4 text-navy" /><p className="mt-2 text-xs font-semibold text-navy">Be found by category</p></div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
