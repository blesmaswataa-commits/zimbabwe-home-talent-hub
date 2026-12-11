import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import {
  BadgeCheck,
  RefreshCw,
  CreditCard,
  Flag,
  LogOut,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Users,
  Mail,
  Inbox,
  History,
  CalendarCheck,
  BriefcaseBusiness,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, inputClass, FormError, errorMessage } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { adminQuery } from "@/lib/marketplace.queries";
import { adminAction, exportAdminCsv, type AdminAction } from "@/lib/marketplace.functions";
import { categoryLabel, ARRANGEMENT_LABEL, AVAILABILITY_LABEL } from "@/lib/workers";
import { supabase } from "@/integrations/supabase/client";
import { downloadCsv } from "@/lib/csv";
import { Download } from "lucide-react";
import { AdminInterviews } from "@/components/site/admin-interviews";
import { useLanguage } from "@/lib/language";
import { HomeStaffAI } from "@/components/site/home-staff-ai";
import { HomeStaffSiteDoctor } from "@/components/site/home-staff-site-doctor";
import { getAdminServiceListings, moderateServiceListing } from "@/lib/service-listings.functions";
import { getWorkerProfileClaims } from "@/lib/marketplace.functions";
import { AdminServiceRequests } from "@/components/site/admin-service-requests";
import { AdminRevenueCentre } from "@/components/site/admin-revenue-centre";
import { AdminWorkerClaims } from "@/components/site/admin-worker-claims";
import { HomeStaffOperationsManager } from "@/components/site/home-staff-operations-manager";
export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      ...meta(
        "Admin dashboard — HomeStaff Zimbabwe",
        "Manage worker approvals, EcoCash payments, employers and safety reports.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({ ai: search["ai"] === "1" ? "1" as const : undefined }),
  beforeLoad: async ({ context }) => {
    const { data, error } = await supabase.rpc("has_role", {
      _user_id: context.user.id,
      _role: "admin",
    });
    return { isAdmin: !error && !!data };
  },
  loader: ({ context }) =>
    context.isAdmin ? context.queryClient.ensureQueryData(adminQuery) : null,
  component: Admin,
});
const tabs = [
  { id: "workers", label: "Workers", icon: Users },
  { id: "worker-claims", label: "Profile claims", icon: ShieldCheck },
  { id: "jobs", label: "Vacancies", icon: BriefcaseBusiness },
  { id: "service-listings", label: "Service listings", icon: Building2 },
  { id: "service-requests", label: "Customer requests", icon: Inbox },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "revenue", label: "Revenue Centre", icon: CreditCard },
  { id: "boosts", label: "Boosts", icon: Star },
  { id: "employers", label: "Employers", icon: Users },
  { id: "interviews", label: "Interviews", icon: CalendarCheck },
  { id: "moderation", label: "Moderation history", icon: History },
  { id: "reports", label: "Reports", icon: Flag },
  { id: "inbox", label: "Inbox", icon: Mail },
  { id: "settings", label: "Settings", icon: Settings },
] as const;
type Tab = (typeof tabs)[number]["id"];
function Admin() {
  const { ai } = Route.useSearch();
  const { t } = useLanguage();
  const { isAdmin, user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function out() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-semibold text-primary">
            <ShieldCheck className="size-4" />
            Admin area
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-navy">{t("admin.dashboard")}</h1>
          <p className="mt-2 break-all text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Button variant="outline" onClick={out}>
          <LogOut />
          Sign out
        </Button>
      </div>
      {isAdmin ? (
        <Operations initialAIopen={ai === "1"} />
      ) : (
        <div className="py-12">
          <h2 className="text-xl font-bold text-navy">{t("admin.noAccess")}</h2>
          <p className="mt-3 text-muted-foreground">
            {t("admin.noAccessText")}
          </p>
        </div>
      )}
    </div>
  );
}
function Operations({ initialAIopen = false }: { initialAIopen?: boolean }) {
  const { t } = useLanguage();
  const { data } = useSuspenseQuery({ ...adminQuery, refetchOnMount: "always" });
  const qc = useQueryClient();
  const loadServiceListings = useServerFn(getAdminServiceListings);
  const moderateListing = useServerFn(moderateServiceListing);
  const loadWorkerClaims = useServerFn(getWorkerProfileClaims);
  const { data: workerClaims = [] } = useQuery({ queryKey: ["admin-worker-claims"], queryFn: () => loadWorkerClaims() });
  const { data: serviceListings = [], isLoading: serviceListingsLoading } = useQuery({
    queryKey: ["admin-service-listings"],
    queryFn: () => loadServiceListings(),
  });
  const act = useServerFn(adminAction);
  const exp = useServerFn(exportAdminCsv);
  async function csv(kind: "workers" | "employers" | "payments" | "reports", name: string) {
    setError(null);
    try {
      const r = await exp({ data: { kind } });
      downloadCsv(name, r.rows, r.columns);
    } catch (e) {
      setError(errorMessage(e));
    }
  }
  const jobPosts = data.jobPosts as Array<{ id: string; employer_id: string; title: string; category: string; city: string; suburb: string; salary_min: number | null; salary_max: number | null; salary_currency: string; arrangement: string; employment_type: string; description: string; requirements: string; application_deadline: string | null; status: string; admin_note: string; created_at: string }>;
  const pendingJobCount = jobPosts.filter((job) => job.status === "pending").length;
  const pendingServiceCount = serviceListings.filter((listing) => listing.status === "pending").length;
  const [tab, setTab] = useState<Tab>(pendingJobCount > 0 ? "jobs" : "workers"),
    [status, setStatus] = useState("pending"),
    [search, setSearch] = useState(""),
    [selected, setSelected] = useState<string | null>(null),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null),
    [notice, setNotice] = useState("");
  async function run(action: AdminAction) {
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      await act({ data: action });
      await qc.invalidateQueries({ queryKey: ["admin-data"] });
      await qc.invalidateQueries({ queryKey: ["marketplace"] });
      await qc.invalidateQueries({ queryKey: ["admin-service-listings"] });
      setNotice(t("admin.saved"));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function moderateService(id: string, nextStatus: "approved" | "rejected" | "pending", adminNote: string) {
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      await moderateListing({ data: { listingId: id, status: nextStatus, note: adminNote } });
      await qc.invalidateQueries({ queryKey: ["admin-service-listings"] });
      setNotice(t("admin.saved"));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const w = data.workers.find((w) => w.id === selected);
  const workerName = (id: string) =>
    data.workers.find((w) => w.id === id)?.name ?? "Removed worker";
  const revenue = data.payments
    .filter((p) => p.status === "confirmed")
    .reduce((sum, p) => sum + p.amount, 0);
  const boosts = data.workers.filter((w) => w.listing !== "free" && w.status === "approved");
  const filtered = data.workers.filter(
    (w) =>
      (status === "all" || w.status === status) &&
      `${w.name} ${w.city} ${w.phone}`.toLowerCase().includes(search.toLowerCase()),
  );
  const employers = [
    ...new Map(data.interviews.map((i) => [i.employer_id ?? i.contact, i])).values(),
  ];
  function choose(id: string) {
    setSelected(id);
    setNote(data.workers.find((w) => w.id === id)?.review_note ?? "");
  }
  async function saveSettings(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await run({
      action: "settings",
      settings: {
        support_contact: String(fd.get("support_contact") ?? ""),
        payment_instructions: String(fd.get("payment_instructions") ?? ""),
        featured_price: fd.get("featured_price") ? Number(fd.get("featured_price")) : null,
        premium_price: fd.get("premium_price") ? Number(fd.get("premium_price")) : null,
        launch_date: String(fd.get("launch_date") ?? "2026-12-13"),
        launch_promo_enabled: fd.get("launch_promo_enabled") === "on",
      },
    });
  }
  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-6">
        {[
          { label: t("admin.totalWorkers"), value: data.workers.length },
          {
            label: t("admin.pending"),
            value: data.workers.filter((w) => w.status === "pending").length,
          },
          {
            label: t("admin.activeListings"),
            value: data.workers.filter((w) => w.status === "approved").length,
          },
          { label: "Pending vacancies", value: pendingJobCount },
          { label: "Pending service listings", value: pendingServiceCount },
          { label: t("admin.activeBoosts"), value: boosts.length },
          { label: t("admin.revenue"), value: `$${revenue.toFixed(2)}` },
        ].map((s) => (
          <div key={s.label} className="rounded-lg border border-border p-4">
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-navy">{s.value}</p>
          </div>
        ))}
      </div>
      <section className="mt-6">
        <HomeStaffSiteDoctor />
      </section>
      <section className="mt-6">
        <HomeStaffAI
          mode="admin"
          initialOpen={initialAIopen}
          reviewItems={[
            ...data.workers.filter((worker) => worker.status === "pending").map((worker) => ({ id: worker.id, kind: "worker" as const, label: worker.name, detail: worker.city })),
            ...jobPosts.filter((job) => job.status === "pending").map((job) => ({ id: job.id, kind: "vacancy" as const, label: job.title, detail: job.city })),
            ...serviceListings.filter((listing) => listing.status === "pending").map((listing) => ({ id: listing.id, kind: "service-listing" as const, label: listing.title, detail: listing.city })),
            ...workerClaims.map((claim) => ({ id: claim.id, kind: "profile-claim" as const, label: claim.worker?.name ?? "Worker profile claim", detail: claim.worker?.city ?? "Ownership verification" })),
            ...data.inbox.filter((item) => item.status === "new" && item.kind === "support").map((item) => ({ id: item.id, kind: "support" as const, label: "New support case", detail: item.created_at })),
            ...data.inbox.filter((item) => item.status === "new" && item.kind === "report").map((item) => ({ id: item.id, kind: "report" as const, label: "New safety report", detail: item.created_at })),
          ]}
          onReview={(kind, id) => {
            setStatus("pending");
            setSearch("");
            if (kind === "worker") {
              setTab("workers");
              choose(id);
              requestAnimationFrame(() => document.getElementById("worker-review-panel")?.scrollIntoView({ behavior: "smooth", block: "center" }));
            } else if (kind === "vacancy") {
              setTab("jobs");
              setSelected(null);
              requestAnimationFrame(() => document.getElementById(`vacancy-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
            } else if (kind === "profile-claim") {
              setTab("worker-claims");
              setSelected(null);
            } else if (kind === "service-listing") {
              setTab("service-listings");
              setSelected(null);
              requestAnimationFrame(() => document.getElementById(`service-listing-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
            } else {
              setTab(kind === "report" ? "reports" : "inbox");
              setSelected(null);
              requestAnimationFrame(() => document.getElementById(`inbox-item-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }));
            }
          }}
          context={[
            "Workers: " + data.workers.length + " total; " + data.workers.filter((worker) => worker.status === "pending").length + " pending; " + data.workers.filter((worker) => worker.status === "approved").length + " approved; " + data.workers.filter((worker) => worker.status === "rejected").length + " rejected.",
            "Vacancies: " + jobPosts.length + " total; " + pendingJobCount + " pending approval; " + jobPosts.filter((job) => job.status === "approved").length + " approved; " + jobPosts.filter((job) => job.status === "rejected").length + " rejected.",
            "Payment records: " + data.payments.length + "; pending: " + data.payments.filter((payment) => payment.status === "pending").length + "; confirmed: " + data.payments.filter((payment) => payment.status === "confirmed").length + ".",
            "Interview requests: " + data.interviews.length + ". Support inbox messages: " + data.inbox.length + ".",
            "Property, accommodation, marketplace and home-service listings: " + serviceListings.length + " total; " + pendingServiceCount + " awaiting admin review.",
            "Worker profile ownership claims: " + workerClaims.length + " pending independent verification; AI must never treat a claimant statement as proof of ownership.",
          ].join("\n")}
        />
      </section>
      <section className="mt-6">
        <HomeStaffOperationsManager />
      </section>
      <div
        role="tablist"
        aria-label="Admin sections"
        className="mt-8 flex flex-wrap gap-1 border-b border-border pb-3"
      >
        {tabs.map((tabItem) => (
          <Button
            key={tabItem.id}
            role="tab"
            aria-selected={tab === tabItem.id}
            variant={tab === tabItem.id ? "default" : "ghost"}
            onClick={() => {
              setTab(tabItem.id);
              setSelected(null);
              setNotice("");
              setError(null);
            }}
          >
            <tabItem.icon />
            {tabItem.id === "jobs" || tabItem.id === "service-listings" || tabItem.id === "service-requests" || tabItem.id === "worker-claims" ? tabItem.label : t("admin." + tabItem.id)}
            {tabItem.id === "jobs" && pendingJobCount > 0 && <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">{pendingJobCount}</span>}
            {tabItem.id === "service-listings" && pendingServiceCount > 0 && <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">{pendingServiceCount}</span>}
            {tabItem.id === "reports" &&
              data.inbox.some((i) => i.kind === "report" && i.status === "new") && (
                <span className="font-bold">•</span>
              )}
          </Button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => void qc.invalidateQueries({ queryKey: ["admin-data"] })}><RefreshCw className="size-4" /> Refresh dashboard</Button>
        <span className="w-full text-sm font-semibold text-navy">{t("admin.export")}</span>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void csv("workers", "worker-registrations")}
        >
          <Download />
          Worker registrations
        </Button>
        <Button size="sm" variant="outline" onClick={() => void csv("employers", "employers")}>
          <Download />
          Employers
        </Button>
        <Button size="sm" variant="outline" onClick={() => void csv("payments", "boost-payments")}>
          <Download />
          Boost payments
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => void csv("reports", "moderation-reports")}
        >
          <Download />
          Moderation reports
        </Button>
      </div>
      <div className="mt-4">
        <FormError error={error} />
        {notice && (
          <p role="status" className="mb-4 text-sm font-semibold text-primary">
            {notice}
          </p>
        )}
      </div>
      <section role="tabpanel" className="py-4">
        {tab === "workers" && (
          <>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">Search registrations</span>
                <Search className="absolute left-3 top-3.5 size-4 text-muted-foreground" />
                <input
                  placeholder={t("admin.search")}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`${inputClass} pl-10`}
                />
              </label>
              <select
                aria-label="Registration status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={`${inputClass} sm:w-48`}
              >
                {["pending", "approved", "rejected", "removed", "all"].map((s) => (
                  <option key={s} value={s}>
                    {s === "all" ? t("admin.allRegistrations") : s[0]?.toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
              <div className="divide-y divide-border">
                {filtered.length === 0 && <Empty text={t("admin.emptyRegistrations")} />}
                {filtered.map((worker) => (
                  <div key={worker.id} className="flex items-center gap-3 py-4">
                    {worker.photoUrl && (
                      <img
                        src={worker.photoUrl}
                        alt={worker.name}
                        className="size-14 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-bold text-navy">{worker.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {categoryLabel(worker.category)} · {worker.city}
                      </p>
                      <p className="text-xs capitalize text-primary">{worker.status}</p>
                    </div>
                    <Button
                      variant={selected === worker.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => choose(worker.id)}
                    >
                      Review
                    </Button>
                  </div>
                ))}
              </div>
              {w && (
                <div id="worker-review-panel" className="space-y-5 lg:border-l lg:border-border lg:pl-6">
                  {w.photoUrl && (
                    <img
                      src={w.photoUrl}
                      alt={w.name}
                      className="aspect-square w-full max-w-xs rounded-lg object-cover"
                    />
                  )}
                  <div>
                    <h2 className="text-xl font-bold text-navy">{w.name}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {w.phone} · {w.suburb}, {w.city}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {categoryLabel(w.category)} · {w.experience} years · ${w.salary}/month
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {ARRANGEMENT_LABEL[w.arrangement]} · {AVAILABILITY_LABEL[w.availability]}
                    </p>
                    <p className="mt-3 whitespace-pre-line text-muted-foreground">{w.intro}</p>
                  </div>
                  {w.cvUrl && (
                    <Button asChild variant="outline">
                      <a href={w.cvUrl} target="_blank" rel="noopener noreferrer">
                        View private CV
                      </a>
                    </Button>
                  )}
                  {w.reference_notes && (
                    <div>
                      <h3 className="font-bold text-navy">{t("admin.privateReferences")}</h3>
                      <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                        {w.reference_notes}
                      </p>
                    </div>
                  )}
                  <ReviewChecklist title="Worker profile checks" checks={[
                    { label: "Full name provided", passed: Boolean(w.name?.trim()) },
                    { label: "Contact number provided", passed: Boolean(w.phone?.trim()) },
                    { label: "Location provided", passed: Boolean(w.city?.trim()) },
                    { label: "Worker category selected", passed: Boolean(w.category) },
                    { label: "Experience and expected salary stated", passed: Number(w.experience) >= 0 && Number.isFinite(Number(w.salary)) },
                    { label: "Profile introduction provided", passed: Boolean(w.intro?.trim()), note: "Check that it describes relevant skills and experience." },
                    { label: "Profile photo uploaded", passed: Boolean(w.photoUrl), note: "Confirm it is appropriate and represents the applicant." },
                    { label: "CV attached", passed: Boolean(w.cvUrl), note: "Review if supplied; do not treat absence alone as proof of fraud." },
                  ]} />
                  <Field label={t("admin.reviewNote")}>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      maxLength={1500}
                      rows={3}
                      className={inputClass}
                    />
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      disabled={busy || w.status === "approved"}
                      onClick={() =>
                        run({ action: "moderate", id: w.id, status: "approved", note })
                      }
                    >
                      <BadgeCheck />
                      {t("admin.approve")}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={busy}
                      onClick={() =>
                        run({ action: "moderate", id: w.id, status: "rejected", note })
                      }
                    >
                      Reject
                    </Button>
                    <Button
                      variant="destructive"
                      disabled={busy}
                      onClick={() => {
                        if (window.confirm(`Remove ${w.name} from public listings?`))
                          void run({ action: "moderate", id: w.id, status: "removed", note });
                      }}
                    >
                      Remove listing
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
        {tab === "worker-claims" && <AdminWorkerClaims />}
        {tab === "jobs" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-navy">Vacancy approvals</h2>
                <p className="mt-1 text-sm text-muted-foreground">New employer vacancies remain private until approved.</p>
              </div>
              <select aria-label="Vacancy status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass + " sm:w-44"}>
                {["pending", "approved", "rejected", "closed", "all"].map((s) => <option key={s} value={s}>{s === "all" ? "All vacancies" : s[0]?.toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            {jobPosts.filter((job) => (status === "all" || job.status === status) && `${job.title} ${job.city} ${job.suburb} ${job.category}`.toLowerCase().includes(search.toLowerCase())).length === 0
              ? <Empty text="No vacancies in this view." />
              : jobPosts.filter((job) => (status === "all" || job.status === status) && `${job.title} ${job.city} ${job.suburb} ${job.category}`.toLowerCase().includes(search.toLowerCase())).map((job) => (
                <article id={`vacancy-${job.id}`} key={job.id} className="mt-5 scroll-mt-24 rounded-xl border border-border p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold text-navy">{job.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{job.category} · {job.suburb ? job.suburb + ", " : ""}{job.city} · {job.arrangement.replace("_", " ")}</p>
                      <p className="mt-1 text-xs font-semibold capitalize text-primary">{job.status} · Submitted {new Date(job.created_at).toLocaleDateString("en-GB")}</p>
                    </div>
                    <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-navy">{job.salary_min == null && job.salary_max == null ? "Salary not stated" : `${job.salary_currency} ${job.salary_min ?? "—"}–${job.salary_max ?? "—"}`}</span>
                  </div>
                  <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">{job.description}</p>
                  {job.requirements && <p className="mt-3 whitespace-pre-line text-sm"><strong>Requirements:</strong> {job.requirements}</p>}
                  {job.application_deadline && <p className="mt-2 text-xs text-muted-foreground">Deadline: {job.application_deadline}</p>}
                  <ReviewChecklist title="Vacancy checks" checks={[
                    { label: "Job title and category provided", passed: Boolean(job.title?.trim() && job.category?.trim()) },
                    { label: "Work location provided", passed: Boolean(job.city?.trim()) },
                    { label: "Description provided", passed: Boolean(job.description?.trim()), note: "Check that duties and work conditions are clear." },
                    { label: "Requirements stated", passed: Boolean(job.requirements?.trim()), note: "If not supplied, decide whether the description is still sufficiently clear." },
                    { label: "Salary or payment terms disclosed", passed: job.salary_min != null || job.salary_max != null, note: "Missing salary is a transparency warning, not automatic grounds for rejection." },
                    { label: "Application deadline valid", passed: !job.application_deadline || new Date(job.application_deadline).getTime() >= Date.now(), note: "Check that the deadline is not in the past." },
                    { label: "Employer identity/contact verified", passed: false, note: "Manual check required; this dashboard record does not itself prove the employer is genuine." },
                    { label: "No suspicious fees or discriminatory wording", passed: false, note: "Manually inspect the advert before publishing." },
                  ]} />
<Field label="Administrator note">
                    <textarea id={`job-note-${job.id}`} defaultValue={job.admin_note} maxLength={1500} rows={2} className={inputClass} />
                  </Field>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button disabled={busy || job.status === "approved"} onClick={() => {
                      const noteValue = (document.getElementById(`job-note-${job.id}`) as HTMLTextAreaElement | null)?.value ?? "";
                      void run({ action: "job_moderate", id: job.id, status: "approved", note: noteValue });
                    }}>Approve vacancy</Button>
                    <Button variant="outline" disabled={busy} onClick={() => {
                      const noteValue = (document.getElementById(`job-note-${job.id}`) as HTMLTextAreaElement | null)?.value ?? "";
                      void run({ action: "job_moderate", id: job.id, status: "rejected", note: noteValue });
                    }}>Reject</Button>
                    <Button variant="destructive" disabled={busy || job.status === "closed"} onClick={() => {
                      if (window.confirm("Close this vacancy?")) {
                        const noteValue = (document.getElementById(`job-note-${job.id}`) as HTMLTextAreaElement | null)?.value ?? "";
                        void run({ action: "job_moderate", id: job.id, status: "closed", note: noteValue });
                      }
                    }}>Close vacancy</Button>
                  </div>
                </article>
              ))}
          </>
        )}
        {tab === "service-listings" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-navy">Property, accommodation, marketplace and home-service listings</h2>
                <p className="mt-1 text-sm text-muted-foreground">Only approved listings appear on the public service pages. Contact numbers are visible only in this admin review area.</p>
              </div>
              <div className="flex gap-2">
                <select aria-label="Service listing status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass + " sm:w-44"}>
                  {["pending", "approved", "rejected", "all"].map((s) => <option key={s} value={s}>{s === "all" ? "All listings" : s[0]?.toUpperCase() + s.slice(1)}</option>)}
                </select>
                <Button size="sm" variant="outline" onClick={() => void qc.invalidateQueries({ queryKey: ["admin-service-listings"] })}><RefreshCw className="size-4" /> Refresh</Button>
              </div>
            </div>
            {serviceListingsLoading ? <p className="py-8 text-sm text-muted-foreground">Loading service listings...</p> : serviceListings.filter((listing) => (status === "all" || listing.status === status) && `${listing.title} ${listing.city} ${listing.suburb ?? ""} ${listing.listing_type}`.toLowerCase().includes(search.toLowerCase())).length === 0 ? (
              <Empty text="No service listings in this view." />
            ) : serviceListings.filter((listing) => (status === "all" || listing.status === status) && `${listing.title} ${listing.city} ${listing.suburb ?? ""} ${listing.listing_type}`.toLowerCase().includes(search.toLowerCase())).map((listing) => (
              <article id={`service-listing-${listing.id}`} key={listing.id} className="mt-5 scroll-mt-24 rounded-xl border border-border p-5">
                <div className="flex flex-wrap gap-4">
                  {listing.photoUrls[0] && <img src={listing.photoUrls[0]} alt={listing.title} className="size-28 rounded-lg object-cover" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold uppercase tracking-wide text-primary">{listing.listing_type.replace("_", " ")}</p>
                    <h3 className="mt-1 text-lg font-bold text-navy">{listing.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{listing.suburb ? listing.suburb + ", " : ""}{listing.city}{listing.price_label ? " · " + listing.price_label : ""}</p>
                    <p className="mt-1 text-xs font-semibold capitalize text-primary">{listing.status} · Submitted {new Date(listing.created_at).toLocaleDateString("en-GB")}</p>
                    <p className="mt-2 text-sm font-semibold">Owner contact: {listing.contact_phone || "Not provided"}</p>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">{listing.description}</p>
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer font-semibold text-navy">Category details and photos ({listing.photoUrls.length})</summary>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap rounded-lg bg-surface-muted p-3 text-xs">{JSON.stringify(listing.details, null, 2)}</pre>
                  {listing.photoUrls.length > 1 && <div className="mt-3 flex flex-wrap gap-2">{listing.photoUrls.slice(1).map((url) => <img key={url} src={url} alt={listing.title} className="size-20 rounded-lg object-cover" />)}</div>}
                </details>
                <Field label="Administrator note">
                  <textarea id={`service-listing-note-${listing.id}`} defaultValue={listing.admin_note ?? ""} maxLength={1000} rows={2} className={inputClass} />
                </Field>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button disabled={busy || listing.status === "approved"} onClick={() => {
                    const noteValue = (document.getElementById(`service-listing-note-${listing.id}`) as HTMLTextAreaElement | null)?.value ?? "";
                    void moderateService(listing.id, "approved", noteValue);
                  }}>Approve listing</Button>
                  <Button variant="outline" disabled={busy || listing.status === "rejected"} onClick={() => {
                    const noteValue = (document.getElementById(`service-listing-note-${listing.id}`) as HTMLTextAreaElement | null)?.value ?? "";
                    void moderateService(listing.id, "rejected", noteValue);
                  }}>Reject listing</Button>
                  {listing.status !== "pending" && <Button variant="outline" disabled={busy} onClick={() => void moderateService(listing.id, "pending", "")}>Return to pending</Button>}
                </div>
              </article>
            ))}
          </>
        )}
        {tab === "service-requests" && <AdminServiceRequests />}
        {tab === "payments" && (
          <>
            <h2 className="text-xl font-bold text-navy">Manual EcoCash payments</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Verify the money in your EcoCash account before confirming. A transaction reference
              alone is not proof of receipt.
            </p>
            {data.payments.length === 0 ? (
              <Empty text="No payment references submitted." />
            ) : (
              data.payments.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between gap-4 border-b border-border py-5 sm:flex-row"
                >
                  <div>
                    <h3 className="font-bold text-navy">{workerName(p.worker_id)}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {p.plan} · USD {p.amount} ·{" "}
                      {new Date(p.created_at).toLocaleDateString("en-GB")}
                    </p>
                    <p className="mt-2 break-all text-sm">Reference: {p.reference}</p>
                    <p className="mt-1 text-xs font-semibold capitalize text-primary">{p.status}</p>
                  </div>
                  {p.status === "pending" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Have you verified receipt of USD ${p.amount} for reference ${p.reference} in your EcoCash account? Only confirm if the funds have arrived.`,
                            )
                          )
                            void run({ action: "payment", id: p.id, confirm: true });
                        }}
                      >
                        Confirm receipt
                      </Button>
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => run({ action: "payment", id: p.id, confirm: false })}
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </>
        )}
        {tab === "boosts" && (
          <>
            <h2 className="text-xl font-bold text-navy">Active featured & premium listings</h2>
            {boosts.length === 0 ? (
              <Empty text="No active paid boosts." />
            ) : (
              boosts.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-5"
                >
                  <div>
                    <p className="font-bold text-navy">{w.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {w.listing} · Ends{" "}
                      {w.boost_expires_at
                        ? new Date(w.boost_expires_at).toLocaleString("en-GB")
                        : ""}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm("End this boost now? This does not issue a refund."))
                        void run({ action: "end_boost", id: w.id });
                    }}
                  >
                    End boost
                  </Button>
                </div>
              ))
            )}
          </>
        )}
        {tab === "employers" && (
          <>
            <h2 className="text-xl font-bold text-navy">Employers & interview requests</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {employers.length} employer contacts · {data.interviews.length} requests
            </p>
            {data.interviews.length === 0 ? (
              <Empty text="No interview requests yet." />
            ) : (
              data.interviews.map((i) => (
                <div
                  key={i.id}
                  className="flex flex-col justify-between gap-4 border-b border-border py-5 sm:flex-row"
                >
                  <div>
                    <h3 className="font-bold text-navy">{i.employer_name}</h3>
                    <p className="mt-1 break-all text-sm">{i.contact}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Worker: {workerName(i.worker_id)} · Preferred: {i.preferred_date}
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">
                      {i.message}
                    </p>
                  </div>
                  {!i.employer_id && ["new", "contacted", "closed"].includes(i.status) ? (
                    <select
                      aria-label={`Request status for ${i.employer_name}`}
                      disabled={busy}
                      value={i.status}
                      onChange={(e) =>
                        run({
                          action: "interview",
                          id: i.id,
                          status: e.target.value as "new" | "contacted" | "closed",
                        })
                      }
                      className={`${inputClass} sm:w-40 sm:self-start`}
                    >
                      {["new", "contacted", "closed"].map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Button variant="outline" onClick={() => setTab("interviews")}>
                      Manage interviews
                    </Button>
                  )}
                </div>
              ))
            )}
          </>
        )}
        {tab === "interviews" && <AdminInterviews data={data} />}
        {tab === "moderation" && (
          <section className="space-y-4">
            <div>
              <h2 className="text-xl font-bold text-navy">Worker moderation history</h2>
              <p className="mt-1 text-sm text-muted-foreground">The latest 100 approval, rejection and removal decisions, recorded with the administrator and timestamp.</p>
            </div>
            {data.moderationEvents.length === 0 && <Empty text="No worker moderation decisions have been recorded yet." />}
            {data.moderationEvents.map((event) => (
              <article key={event.id} className="rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-navy">{workerName(event.worker_id)}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {event.previous_status} → {event.new_status}
                    </p>
                  </div>
                  <time className="text-xs text-muted-foreground">{new Date(event.created_at).toLocaleString()}</time>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">Administrator: {event.admin_id}</p>
                {event.note && <p className="mt-2 whitespace-pre-line text-sm">{event.note}</p>}
              </article>
            ))}
          </section>
        )}
        {(tab === "reports" || tab === "inbox") && (
          <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-forest-deep to-forest px-5 py-5 text-white sm:px-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.16em] text-white/70">HomeStaff conversations</p>
                <h2 className="mt-1 text-2xl font-extrabold">{tab === "reports" ? "Safety reports" : "Support inbox"}</h2>
                <p className="mt-1 text-sm text-white/80">Every message deserves a helpful, respectful response.</p>
              </div>
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold">{data.inbox.filter((i) => i.kind === (tab === "reports" ? "report" : "support")).length} messages</span>
            </div>
            <div className="space-y-4 bg-[#edf4ee] p-3 sm:p-6">
              {data.inbox.filter((i) => i.kind === (tab === "reports" ? "report" : "support")).length === 0 && <div className="rounded-2xl bg-white p-10 text-center shadow-sm"><Inbox className="mx-auto size-10 text-primary/60" /><Empty text="Your inbox is clear. New messages will appear here." /></div>}
              {data.inbox.filter((i) => i.kind === (tab === "reports" ? "report" : "support")).map((i) => (
                <article id={`inbox-item-${i.id}`} key={i.id} className="rounded-2xl border border-white/80 bg-white p-4 shadow-sm sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 font-extrabold text-primary">{i.name.trim().split(/\\s+/).map((part) => part[0]).slice(0,2).join("").toUpperCase()}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2"><h3 className="font-extrabold text-navy">{i.name}</h3><span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${i.status === "new" ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{i.status}</span></div>
                        <p className="mt-1 break-all text-xs text-muted-foreground">{i.contact}</p>
                        {i.worker_id && <p className="mt-2 text-xs font-semibold text-primary">Profile: {workerName(i.worker_id)}</p>}
                        <div className="mt-3 inline-block max-w-full rounded-2xl rounded-tl-sm bg-[#edf4ee] px-4 py-3 text-sm leading-6 text-navy"><p className="whitespace-pre-line break-words">{i.message}</p></div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 pl-14 sm:pl-0">
                      {i.status === "new" && <Button variant="outline" disabled={busy} onClick={() => run({ action: "inbox", id: i.id, status: "resolved" })}>Mark resolved</Button>}
                      {i.worker_id && <Button variant="destructive" disabled={busy} onClick={() => { if (i.worker_id && window.confirm("Remove this reported listing from public view?")) void run({ action: "moderate", id: i.worker_id, status: "removed", note: "Listing removed following a safety review. Please contact our team." }); }}>Remove listing</Button>}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        {tab === "revenue" && <AdminRevenueCentre />}
        {tab === "settings" && (
          <form onSubmit={saveSettings} className="max-w-2xl space-y-5">
            <h2 className="text-xl font-bold text-navy">Business settings</h2>
            <section className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <h3 className="font-bold text-navy">Two-month launch promotion</h3>
              <p className="mt-1 text-sm text-muted-foreground">The marketing promotion starts on the launch date below and ends two calendar months later. Paid features switch to their normal prices automatically after the promotion period.</p>
              <Field label="Public launch date">
                <input name="launch_date" type="date" required defaultValue={data.settings?.launch_date ?? "2026-12-13"} className={inputClass} />
              </Field>
              <label className="mt-3 flex items-center gap-2 text-sm font-medium text-navy">
                <input name="launch_promo_enabled" type="checkbox" defaultChecked={data.settings?.launch_promo_enabled ?? true} className="size-4" />
                Enable the launch promotion
              </label>
            </section>
            <Field label="Public support contacts" hint="One WhatsApp number or email per line.">
              <textarea
                name="support_contact"
                rows={3}
                maxLength={200}
                defaultValue={data.settings?.support_contact ?? ""}
                className={inputClass}
              />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="7-day featured price (USD)">
                <input
                  name="featured_price"
                  type="number"
                  min="0.01"
                  max="10000"
                  step="0.01"
                  defaultValue={data.settings?.featured_price ?? ""}
                  className={inputClass}
                />
              </Field>
              <Field label="30-day premium price (USD)">
                <input
                  name="premium_price"
                  type="number"
                  min="0.01"
                  max="10000"
                  step="0.01"
                  defaultValue={data.settings?.premium_price ?? ""}
                  className={inputClass}
                />
              </Field>
            </div>
            <Field
              label="EcoCash payment instructions"
              hint="Include receiving number and registered name. Clear this field to pause new paid boost requests."
            >
              <textarea
                name="payment_instructions"
                rows={7}
                maxLength={1000}
                defaultValue={data.settings?.payment_instructions ?? ""}
                className={inputClass}
              />
            </Field>
            <Button type="submit" disabled={busy}>
              <Save />
              {busy ? "Saving…" : "Save settings"}
            </Button>
          </form>
        )}
      </section>
    </>
  );
}
function ReviewChecklist({ title, checks }: { title: string; checks: Array<{ label: string; passed: boolean; note?: string }> }) {
  const warnings = checks.filter((check) => !check.passed).length;
  return (
    <details className="rounded-xl border border-border bg-muted/20 p-4">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold text-navy">
        <span>{title}</span>
        <span className="text-xs font-semibold text-muted-foreground">{checks.length - warnings}/{checks.length} checks complete · {warnings} need attention</span>
      </summary>
      <ul className="mt-3 space-y-2">
        {checks.map((check) => (
          <li key={check.label} className="flex items-start gap-2 text-sm">
            <span aria-hidden="true" className={check.passed ? "font-bold text-emerald-700" : "font-bold text-amber-700"}>{check.passed ? "✓" : "!"}</span>
            <span className="min-w-0">
              <span className="font-medium">{check.label}</span>
              {check.note && <span className="block text-xs text-muted-foreground">{check.note}</span>}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">This checklist is decision support only. It does not verify identity or automatically approve/reject a submission. Admin must complete manual checks and make the final decision.</p>
    </details>
  );
}
function Empty({ text }: { text: string }) {
  return <p className="py-10 text-center text-sm text-muted-foreground">{text}</p>;
}
