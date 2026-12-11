import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardList, ArrowRight, Clock3, CheckCircle2, XCircle, Building2 } from "lucide-react";
import { getMyServiceListings } from "@/lib/service-listings.functions";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/_authenticated/my-listings")({
  head: () => ({ meta: [...meta("My listings | HomeStaff Zimbabwe", "Track your property, accommodation, marketplace and home-service adverts.").meta, { name: "robots", content: "noindex" }] }),
  component: MyListingsPage,
});

type Listing = Awaited<ReturnType<typeof getMyServiceListings>>[number];

function MyListingsPage() {
  const load = useServerFn(getMyServiceListings);
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["my-service-listings"],
    queryFn: () => load(),
  });
  const labels: Record<string, string> = {
    property: "Property",
    accommodation: "Accommodation",
    marketplace: "Household marketplace",
    home_service: "Home service",
  };
  const statusText: Record<string, string> = {
    pending: "Awaiting review",
    approved: "Approved and public",
    rejected: "Changes required",
  };
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14">
      <Link to="/" className="text-sm font-semibold text-primary hover:underline">← My account</Link>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your adverts</p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy">My HomeStaff listings</h1>
          <p className="mt-2 text-sm text-muted-foreground">Track review decisions for properties, accommodation, household items and home services.</p>
        </div>
        <div className="flex flex-wrap gap-2"><Link to="/profile" className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy">Edit profile</Link><Link to="/requests" className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy">My requests</Link><Link to="/billing" className="inline-flex h-11 items-center rounded-xl border border-primary/30 bg-primary/5 px-4 text-sm font-extrabold text-primary">Promote / Boost</Link><Link to="/list" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white">Create a listing <ArrowRight className="size-4" /></Link></div>
      </div>
      {isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading your listings...</p> :
       error ? <p role="alert" className="py-12 text-center text-sm text-destructive">Your listings could not be loaded. Please refresh and try again.</p> :
       data.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-dashed border-border bg-surface-muted px-6 py-14 text-center">
          <ClipboardList className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 text-xl font-extrabold text-navy">You have not submitted any listings yet</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Create your first advert. You can track its approval status here after submission.</p>
          <Link to="/list" className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-white">Create your first listing</Link>
        </section>
       ) : (
        <div className="mt-8 grid gap-4">
          {data.map((listing: Listing) => {
            const approved = listing.status === "approved";
            const rejected = listing.status === "rejected";
            const StatusIcon = approved ? CheckCircle2 : rejected ? XCircle : Clock3;
            return (
              <article key={listing.id} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 gap-3">
                    <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Building2 className="size-5" /></div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-primary">{labels[listing.listing_type] ?? "HomeStaff listing"}</p>
                      <h2 className="mt-1 break-words text-lg font-extrabold text-navy">{listing.title}</h2>
                      <p className="mt-1 text-sm text-muted-foreground">{[listing.suburb, listing.city].filter(Boolean).join(", ")}{listing.price_label ? " · " + listing.price_label : ""}</p>
                    </div>
                  </div>
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${approved ? "bg-emerald-50 text-emerald-800" : rejected ? "bg-red-50 text-red-800" : "bg-amber-50 text-amber-800"}`}>
                    <StatusIcon className="size-3.5" />{statusText[listing.status] ?? listing.status}
                  </span>
                </div>
                <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">{listing.description}</p>
                {rejected && listing.admin_note && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-900"><strong>Admin feedback:</strong> {listing.admin_note}</div>}
                <p className="mt-4 text-xs text-muted-foreground">Submitted {new Date(listing.created_at).toLocaleDateString()}</p>
              </article>
            );
          })}
        </div>
       )}
    </main>
  );
}
