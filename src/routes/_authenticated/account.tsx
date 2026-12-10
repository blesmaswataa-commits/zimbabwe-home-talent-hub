import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { BriefcaseBusiness, ClipboardList, ShieldCheck, UserRound, LogOut, ArrowRight, IdCard, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { meta } from "@/components/site/page";
import { myAccountOverviewQuery } from "@/lib/marketplace.queries";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account")({
  validateSearch: (s: Record<string, unknown>): { welcome?: "employer" } => s["welcome"] === "employer" ? { welcome: "employer" } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(myAccountOverviewQuery),
  head: () => ({ meta: [...meta("My HomeStaff account", "Manage your HomeStaff worker and employer activity.").meta, { name: "robots", content: "noindex" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { welcome } = Route.useSearch();
  const { user } = Route.useRouteContext();
  const { data } = useSuspenseQuery(myAccountOverviewQuery);
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await supabase.auth.signOut();
    qc.clear();
    await navigate({ to: "/auth", replace: true });
  }
  if (data.isAdmin) return (
    <main className="mx-auto max-w-4xl px-4 py-12">
      <div className="rounded-2xl border border-border bg-card p-7">
        <ShieldCheck className="size-9 text-primary" />
        <h1 className="mt-3 text-3xl font-extrabold text-navy">Administrator account</h1>
        <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
        <Button asChild className="mt-6"><Link to="/admin" search={{ ai: undefined }}>Open admin dashboard <ArrowRight className="size-4" /></Link></Button>
      </div>
    </main>
  );
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14">
      {welcome === "employer" && <div role="status" className="mb-6 rounded-xl border border-primary/30 bg-primary-soft p-4 text-sm font-medium text-navy"><strong>Email verified successfully.</strong> Your HomeStaff employer account is ready. You can now post vacancies and manage applicants.</div>}
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Your HomeStaff account</p>
      <h1 className="mt-2 text-3xl font-extrabold text-navy">Welcome back{data.worker?.name ? `, ${data.worker.name}` : ""}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{user.email}</p>
      <div className="mt-6 flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/profile"><IdCard className="size-4" /> Manage my profile and business logo <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/inbox"><MessageSquare className="size-4" /> Inbox <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/history"><ClipboardList className="size-4" /> My activity & projects <ArrowRight className="size-4" /></Link></Button><Button asChild><Link to="/billing">Promotions & business plans <ArrowRight className="size-4" /></Link></Button></div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-border bg-card p-6">
          <UserRound className="size-7 text-primary" />
          <h2 className="mt-3 text-xl font-bold text-navy">Worker profile</h2>
          {data.worker ? <><p className="mt-2 text-sm text-muted-foreground">Your worker profile is {data.worker.status}. Use Applications to track job opportunities and updates from employers.</p><Button asChild className="mt-5" variant="outline"><Link to="/jobs">Browse available jobs</Link></Button></> : <><p className="mt-2 text-sm text-muted-foreground">Looking for household work? Create a worker profile and submit your details for review.</p><Button asChild className="mt-5"><Link to="/register">Register as a worker <ArrowRight className="size-4" /></Link></Button></>}
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <BriefcaseBusiness className="size-7 text-primary" />
          <h2 className="mt-3 text-xl font-bold text-navy">Employer vacancies</h2>
          <p className="mt-2 text-sm text-muted-foreground">You have {data.vacancyCount} vacancy{data.vacancyCount === 1 ? "" : "ies"} submitted. Review pending and approved listings or post a new role.</p>
          <div className="mt-5 flex flex-wrap gap-2"><Button asChild><Link to="/my-vacancies">My vacancies <ArrowRight className="size-4" /></Link></Button><Button asChild variant="outline"><Link to="/post-job">Post a vacancy</Link></Button></div>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <ClipboardList className="size-7 text-primary" />
          <h2 className="mt-3 text-xl font-bold text-navy">Applications</h2>
          <p className="mt-2 text-sm text-muted-foreground">You have submitted {data.applicantCount} job application{data.applicantCount === 1 ? "" : "s"}. Track updates from employers and review applicants to your vacancies.</p>
          <Button asChild className="mt-5"><Link to="/applications">Open applications <ArrowRight className="size-4" /></Link></Button>
        </article>
        <article className="rounded-2xl border border-border bg-card p-6">
          <BriefcaseBusiness className="size-7 text-primary" />
          <h2 className="mt-3 text-xl font-bold text-navy">Find opportunities</h2>
          <p className="mt-2 text-sm text-muted-foreground">Browse approved household vacancies, save jobs and apply from your account.</p>
          <Button asChild className="mt-5" variant="outline"><Link to="/jobs">Find a job <ArrowRight className="size-4" /></Link></Button>
        </article>
      </div>
      <div className="mt-8 flex justify-end"><Button variant="outline" onClick={() => void signOut()}><LogOut className="size-4" /> Sign out</Button></div>
    </main>
  );
}
