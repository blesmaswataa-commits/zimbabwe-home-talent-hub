import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, BadgeCheck, CheckCircle2, ShieldCheck } from "lucide-react";
import { getApprovedServiceListings, getServiceListingContact } from "@/lib/service-listings.functions";

type ListingType = "property" | "accommodation" | "marketplace" | "home_service";
type ServicePageConfig = {
  eyebrow: string; title: string; intro: string; icon: LucideIcon;
  listingType: ListingType;
  benefits: string[]; steps: string[]; caution: string; cta: string;
};

export function ServiceLanding({ config }: { config: ServicePageConfig }) {
  const Icon = config.icon;
  const getContact = useServerFn(getServiceListingContact);
  const [contacts, setContacts] = useState<Record<string, string>>({});
  const [contactError, setContactError] = useState<string | null>(null);
  async function showContact(listingId: string) {
    setContactError(null);
    try {
      const result = await getContact({ data: { listingId } });
      setContacts((current) => ({ ...current, [listingId]: result.phone }));
    } catch {
      setContactError("Sign in to view contact details. If you are already signed in, refresh and try again.");
    }
  }
  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["service-listings", config.listingType],
    queryFn: () => getApprovedServiceListings({ data: { listingType: config.listingType } }),
  });
  return <main className="min-h-screen bg-background">
    <section className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <Link to="/explore" className="text-sm font-semibold text-primary-foreground/75 hover:text-primary-foreground">← All HomeStaff services</Link>
        <div className="mt-8 flex size-14 items-center justify-center rounded-2xl bg-gold text-forest-deep"><Icon className="size-7"/></div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.18em] text-gold">{config.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">{config.title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-primary-foreground/85">{config.intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/list" className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep">Create a listing<ArrowRight className="size-4"/></Link>
          <Link to="/explore" className="inline-flex h-12 items-center rounded-xl border border-primary-foreground/35 px-5 text-sm font-bold text-primary-foreground">Explore other services</Link>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Available now</p><h2 className="mt-2 text-2xl font-extrabold text-navy">Approved listings</h2></div>
        <span className="text-sm text-muted-foreground">{listings.length} listing(s)</span>
      </div>
      {isLoading ? <p className="py-8 text-sm text-muted-foreground">Loading listings...</p> : listings.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-border p-8 text-center">
          <p className="font-bold text-navy">No approved listings yet</p>
          <p className="mt-2 text-sm text-muted-foreground">Be among the first to list here. New listings appear after HomeStaff reviews and approves them.</p>
          <Link to="/list" className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground">Create a listing <ArrowRight className="size-4"/></Link>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => {
            const details = listing.details && typeof listing.details === "object" && !Array.isArray(listing.details)
              ? Object.entries(listing.details).filter(([, value]) => ["string", "number", "boolean"].includes(typeof value) && String(value).trim().length > 0)
              : [];
            return <article key={listing.id} className="overflow-hidden rounded-2xl border border-border bg-card">
              {listing.photoUrls[0] ? <img src={listing.photoUrls[0]} alt={listing.title} loading="lazy" className="aspect-[16/10] w-full object-cover"/> : <div className="grid aspect-[16/10] place-items-center bg-surface-muted text-sm text-muted-foreground">No photo provided</div>}
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-primary">{listing.suburb ? `${listing.suburb}, ${listing.city}` : listing.city}</p>
                <h3 className="mt-2 text-lg font-extrabold text-navy">{listing.title}</h3>
                {listing.price_label && <p className="mt-2 font-bold text-navy">{listing.price_label}</p>}
                <p className="mt-3 line-clamp-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">{listing.description}</p>
                {details.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{details.slice(0,4).map(([key,value])=><span key={key} className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-navy">{key.replaceAll("_"," ")}: {String(value)}</span>)}</div>}
                {listing.photoUrls.length > 1 && <p className="mt-3 text-xs text-muted-foreground">{listing.photoUrls.length} photos</p>}
                <div className="mt-4 border-t border-border pt-3">
                  {contacts[listing.id] ? (
                    <a href={`tel:${contacts[listing.id]}`} className="text-sm font-bold text-primary">Call {contacts[listing.id]}</a>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => void showContact(listing.id)}>Show contact</Button>
                  )}
                  {contactError && !contacts[listing.id] && <p className="mt-2 text-xs text-muted-foreground">{contactError} <Link to="/auth" search={{ next: "account" }} className="font-bold text-primary underline">Sign in</Link></p>}
                </div>
              </div>
            </article>;
          })}
        </div>
      )}
    </section>
    <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.1fr_.9fr] md:py-16 lg:px-8">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">What this service offers</p>
        <h2 className="mt-2 text-2xl font-extrabold text-navy">Designed for Zimbabwe</h2>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">{config.benefits.map((benefit)=><div key={benefit} className="flex gap-3 rounded-xl border border-border bg-card p-4"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary"/><span className="text-sm font-semibold leading-6 text-navy">{benefit}</span></div>)}</div>
        <div className="mt-8 rounded-2xl border border-border bg-surface-muted p-5">
          <div className="flex items-center gap-2 text-navy"><ShieldCheck className="size-5 text-primary"/><h3 className="font-extrabold">Safety comes first</h3></div>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{config.caution}</p>
        </div>
      </div>
      <aside className="h-fit rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">How it works</p>
        <ol className="mt-5 space-y-5">{config.steps.map((step,i)=><li key={step} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">{i+1}</span><span className="pt-1 text-sm font-semibold leading-6 text-navy">{step}</span></li>)}</ol>
        <div className="mt-6 border-t border-border pt-5">
          <p className="text-sm font-extrabold text-navy">Have something to list?</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Create your listing directly. HomeStaff reviews it before publication.</p>
          <Link to="/list" className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Create a listing <ArrowRight className="size-4"/></Link>
        </div>
      </aside>
    </section>
    <section className="border-t border-border bg-surface-muted"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6 lg:px-8"><div className="flex items-center gap-3"><BadgeCheck className="size-5 text-primary"/><p className="text-sm font-bold text-navy">HomeStaff Zimbabwe — one platform, more possibilities.</p></div><Link to="/" className="text-sm font-extrabold text-primary hover:underline">Back to homepage</Link></div></section>
  </main>;
}
