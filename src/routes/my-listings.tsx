import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { PageHeader, meta } from "@/components/site/page";
import { Button } from "@/components/ui/button";
import { getMyServiceListings } from "@/lib/service-listings.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/my-listings")({
  head: () => meta("My listings | HomeStaff Zimbabwe", "Track your property, accommodation, marketplace and home-service listings."),
  component: MyListings,
});

function MyListings() {
  const loadMine = useServerFn(getMyServiceListings);
  const [authReady, setAuthReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (active) { setSignedIn(!!data.user); setAuthReady(true); }
    }).catch(() => { if (active) setAuthReady(true); });
    return () => { active = false; };
  }, []);
  const { data: listings = [], isLoading, error } = useQuery({
    queryKey: ["my-service-listings"],
    queryFn: () => loadMine(),
    enabled: signedIn,
  });
  return <>
    <PageHeader eyebrow="Your HomeStaff account" title="My service listings">
      Track submissions and see which listings have been approved for public display.
    </PageHeader>
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {!authReady ? <p className="text-sm text-muted-foreground">Checking your account...</p> : !signedIn ? (
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-xl font-bold text-navy">Sign in to view your listings</h2>
          <Button asChild className="mt-4"><Link to="/auth" search={{ next: "my-listings" }}>Sign in</Link></Button>
        </section>
      ) : isLoading ? <p className="text-sm text-muted-foreground">Loading your listings...</p> : error ? (
        <p role="alert" className="text-sm text-destructive">Could not load your listings. Please refresh and try again.</p>
      ) : listings.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border p-8 text-center">
          <h2 className="font-bold text-navy">You have not submitted any service listings yet</h2>
          <Button asChild className="mt-4"><Link to="/list">Create a listing</Link></Button>
        </section>
      ) : (
        <div className="space-y-4">
          {listings.map((listing) => (
            <article key={listing.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-primary">{listing.listing_type.replace("_", " ")}</p>
                  <h2 className="mt-1 text-lg font-bold text-navy">{listing.title}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{listing.suburb ? listing.suburb + ", " : ""}{listing.city}{listing.price_label ? " · " + listing.price_label : ""}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${listing.status === "approved" ? "bg-primary-soft text-primary" : listing.status === "rejected" ? "bg-destructive/10 text-destructive" : "bg-amber-100 text-amber-900"}`}>{listing.status}</span>
              </div>
              <p className="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-6 text-muted-foreground">{listing.description}</p>
              {listing.status === "pending" && <p className="mt-3 text-xs text-muted-foreground">Your listing is waiting for HomeStaff review.</p>}
              {listing.status === "rejected" && listing.admin_note && <p className="mt-3 rounded-lg bg-destructive/5 p-3 text-sm text-destructive">Review note: {listing.admin_note}</p>}
              {listing.status === "approved" && <p className="mt-3 text-xs font-semibold text-primary">Your listing is now visible on the relevant public service page.</p>}
            </article>
          ))}
          <Button asChild><Link to="/list">Create another listing</Link></Button>
        </div>
      )}
    </main>
  </>;
}
