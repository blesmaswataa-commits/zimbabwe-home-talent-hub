import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Activity, ArrowRight, BriefcaseBusiness, Building2, ClipboardList, CreditCard, IdCard, MessageSquare, UserRound, Settings } from "lucide-react";
import { getMyJobPosts, getMyJobApplications } from "@/lib/job-posts.functions";
import { getMyServiceListings, getMyServiceListingRequests } from "@/lib/service-listings.functions";
import { getMyMonetizationOrders } from "@/lib/monetization.functions";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [...meta("My HomeStaff activity | HomeStaff Zimbabwe", "Find your HomeStaff profile, listings, applications, requests and account history.").meta, { name: "robots", content: "noindex" }] }),
  component: MyHomeStaffPage,
});

type HistoryItem = {
  id: string;
  title: string;
  detail: string;
  date: string;
  href: "/my-vacancies" | "/applications" | "/my-listings" | "/requests" | "/billing";
  kind: string;
};

function safeDate(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString("en-GB");
}

function MyHomeStaffPage() {
  const loadJobs = useServerFn(getMyJobPosts);
  const loadApplications = useServerFn(getMyJobApplications);
  const loadListings = useServerFn(getMyServiceListings);
  const loadRequests = useServerFn(getMyServiceListingRequests);
  const loadOrders = useServerFn(getMyMonetizationOrders);
  const { data, isLoading, error } = useQuery({
    queryKey: ["my-homestaff-history"],
    queryFn: async () => {
      const [jobs, applications, listings, requests, orders] = await Promise.all([
        loadJobs(), loadApplications(), loadListings(), loadRequests(), loadOrders(),
      ]);
      return { jobs, applications, listings, requests, orders };
    },
    staleTime: 30_000,
  });

  const items: HistoryItem[] = [];
  if (data) {
    for (const job of data.jobs as Array<Record<string, unknown>>) items.push({
      id: String(job["id"]), title: String(job["title"] ?? "Vacancy"), detail: `Vacancy posted · ${String(job["status"] ?? "submitted")}`,
      date: String(job["created_at"] ?? ""), href: "/my-vacancies", kind: "Vacancy",
    });
    const applicationData = data.applications as { applicant?: Array<Record<string, unknown>>; employer?: Array<Record<string, unknown>> };
    for (const app of applicationData.applicant ?? []) items.push({
      id: String(app["id"]), title: String(app["job_title"] ?? "Job application"), detail: `You applied · ${String(app["status"] ?? "submitted")}`,
      date: String(app["created_at"] ?? ""), href: "/applications", kind: "Application",
    });
    for (const app of applicationData.employer ?? []) items.push({
      id: String(app["id"]), title: String(app["job_title"] ?? "Applicant update"), detail: `Applicant activity · ${String(app["status"] ?? "submitted")}`,
      date: String(app["updated_at"] ?? app["created_at"] ?? ""), href: "/applications", kind: "Applicant",
    });
    for (const listing of data.listings as Array<Record<string, unknown>>) items.push({
      id: String(listing["id"]), title: String(listing["title"] ?? "HomeStaff listing"),
      detail: `Listing submitted · ${String(listing["status"] ?? "pending")}`,
      date: String(listing["created_at"] ?? ""), href: "/my-listings", kind: "Listing",
    });
    for (const request of data.requests as Array<Record<string, unknown>>) {
      const ownRequest = Boolean(request["requester_id"]);
      const listing = request["service_listings"] as { title?: string } | null;
      items.push({
        id: String(request["id"]), title: listing?.title ?? "Service request",
        detail: `${ownRequest ? "Request activity" : "Enquiry activity"} · ${String(request["status"] ?? "pending")}`,
        date: String(request["updated_at"] ?? request["created_at"] ?? ""), href: "/requests", kind: "Request",
      });
    }
    for (const order of data.orders as Array<Record<string, unknown>>) items.push({
      id: String(order["id"]), title: String(order["product_name"] ?? "HomeStaff payment"),
      detail: `Payment · ${String(order["payment_status"] ?? "pending")}`,
      date: String(order["created_at"] ?? ""), href: "/billing", kind: "Payment",
    });
  }
  items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const shortcuts = [
    { title: "Profile settings", description: "Update your personal details, account types, profile photo and business logo", href: "/profile", icon: Settings },
    { title: "My vacancies", description: "Manage jobs you have posted and their approval status", href: "/my-vacancies", icon: BriefcaseBusiness },
    { title: "My listings", description: "Property, accommodation, marketplace and home services", href: "/my-listings", icon: Building2 },
    { title: "Applications", description: "Track jobs you applied for and applicants you received", href: "/applications", icon: ClipboardList },
    { title: "Requests & enquiries", description: "Follow up on bookings, viewings and service requests", href: "/requests", icon: MessageSquare },
    { title: "Payments & promotions", description: "Review payment references, boosts and subscriptions", href: "/billing", icon: CreditCard },
  ] as const;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.16em] text-primary"><Activity className="size-4" /> Your HomeStaff space</p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy">My HomeStaff</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">One place to find your profile, manage everything you have posted and follow your activity over time.</p>
        </div>
        <div className="flex flex-wrap gap-2"><Link to="/profile" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground"><Settings className="size-4" /> Profile settings</Link><Link to="/account" className="inline-flex h-11 items-center gap-2 rounded-xl border border-border px-4 text-sm font-bold text-navy">Account dashboard <ArrowRight className="size-4" /></Link></div>
      </div>

      <section className="mt-7">
        <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-extrabold text-navy">Quick access</h2><Link to="/profile" className="text-sm font-bold text-primary">Open profile settings</Link></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map(({ title, description, href, icon: Icon }) => (
            <Link key={href} to={href} className="group rounded-2xl border border-border bg-card p-5 transition hover:border-primary/50 hover:shadow-sm">
              <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1" /></div>
              <h3 className="mt-4 font-extrabold text-navy">{title}</h3><p className="mt-1 text-sm leading-5 text-muted-foreground">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center gap-2"><Activity className="size-5 text-primary" /><h2 className="text-xl font-extrabold text-navy">My activity history</h2></div>
        <p className="mt-1 text-sm text-muted-foreground">Your recorded vacancies, applications, listings, requests and payment activity, newest first.</p>
        {isLoading ? <p className="py-10 text-sm text-muted-foreground">Loading your HomeStaff history…</p> :
          error ? <p role="alert" className="mt-4 rounded-xl border border-destructive/30 p-4 text-sm text-destructive">We could not load your full activity history. Please refresh or open the relevant section above.</p> :
          items.length === 0 ? <div className="mt-4 rounded-2xl border border-dashed border-border p-8 text-center"><UserRound className="mx-auto size-8 text-primary" /><h3 className="mt-3 font-bold text-navy">Your activity will appear here</h3><p className="mt-1 text-sm text-muted-foreground">When you post, apply, send a request or make a payment, the record will be listed here.</p></div> :
          <div className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
            {items.map((item, index) => <div key={item.kind + item.id + index} className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
              <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-bold text-primary">{item.kind}</span><span className="text-xs text-muted-foreground">{safeDate(item.date)}</span></div><h3 className="mt-2 break-words font-bold text-navy">{item.title}</h3><p className="mt-1 text-sm text-muted-foreground">{item.detail}</p></div>
              <Link to={item.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-primary">Open <ArrowRight className="size-4" /></Link>
            </div>)}
          </div>}
        <p className="mt-3 text-xs leading-5 text-muted-foreground">History shows records currently available in your HomeStaff account. It cannot recreate activity that was never saved or records that were deleted before this history view was introduced.</p>
      </section>
    </main>
  );
}
