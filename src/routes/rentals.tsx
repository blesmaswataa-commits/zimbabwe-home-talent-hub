import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { ArrowRight, Bath, BedDouble, Building2, MapPin, Ruler, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApprovedServiceListings, getServiceListingContact } from "@/lib/service-listings.functions";
import { meta } from "@/components/site/page";
import { MessageAdvertiserButton } from "@/components/site/message-advertiser-button";

export const Route = createFileRoute("/rentals")({
  head: () => meta("Buy, Sell & Rent Property in Zimbabwe | HomeStaff", "Find houses, stands, flats, farms and commercial properties for sale or rent across Zimbabwe."),
  component: PropertyMarketplace,
});

const inputClass = "h-12 w-full rounded-xl border border-white/20 bg-white px-3 text-sm font-semibold text-navy outline-none focus:border-gold";
const propertyTypes = ["All property types", "House", "Flat / apartment", "Cottage", "Room", "Residential stand / land", "Commercial building", "Office", "Shop", "Warehouse", "Farm / agricultural land", "Lodge / guest house", "Industrial property"];

function PropertyMarketplace() {
  const loadListings = useServerFn(getApprovedServiceListings);
  const getContact = useServerFn(getServiceListingContact);
  const [intent, setIntent] = useState("all");
  const [location, setLocation] = useState("");
  const [type, setType] = useState("All property types");
  const [contacts, setContacts] = useState<Record<string, string>>({});
  const [contactError, setContactError] = useState("");
  const { data: listings = [], isLoading, error } = useQuery({
    queryKey: ["property-marketplace"],
    queryFn: () => loadListings({ data: { listingType: "property" } }),
  });
  const visible = useMemo(() => listings.filter((listing) => {
    const details = listing.details && typeof listing.details === "object" && !Array.isArray(listing.details) ? listing.details as Record<string, unknown> : {};
    const transaction = typeof details["transaction_type"] === "string" ? details["transaction_type"] : "rent";
    const propertyType = typeof details["property_type"] === "string" ? details["property_type"] : "";
    const place = [listing.city, listing.suburb].filter(Boolean).join(" ").toLowerCase();
    return (intent === "all" || transaction === intent) &&
      (!location.trim() || place.includes(location.trim().toLowerCase())) &&
      (type === "All property types" || propertyType === type);
  }), [listings, intent, location, type]);

  async function revealContact(id: string) {
    setContactError("");
    try {
      const result = await getContact({ data: { listingId: id } });
      setContacts((old) => ({ ...old, [id]: result.phone }));
    } catch {
      setContactError("Sign in to view advertiser contact details.");
    }
  }

  return <main className="min-h-screen bg-background">
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute -right-24 -top-24 size-96 rounded-full border-[36px] border-gold/20" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <Link to="/explore" className="text-sm font-semibold text-white/75 hover:text-white">← Explore HomeStaff</Link>
        <div className="mt-7 flex size-14 items-center justify-center rounded-2xl bg-gold text-forest-deep"><Building2 className="size-7"/></div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-gold">HomeStaff Real Estate</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">Find a place. Make it yours.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">Buy, sell or rent houses, flats, residential stands, farms and commercial property across Zimbabwe.</p>
        <div className="mt-8 grid gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-sm sm:grid-cols-[1fr_1fr_1.2fr_auto]">
          <select aria-label="Property transaction" className={inputClass} value={intent} onChange={(e) => setIntent(e.target.value)}>
            <option value="all">Buy or rent</option><option value="sale">For sale</option><option value="rent">For rent</option><option value="lease">For lease</option>
          </select>
          <select aria-label="Property type" className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>
            {propertyTypes.map((item) => <option key={item}>{item}</option>)}
          </select>
          <input aria-label="City or suburb" className={inputClass} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City or suburb e.g. Harare, Borrowdale"/>
          <button type="button" onClick={() => document.getElementById("property-results")?.scrollIntoView({behavior:"smooth"})} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep"><Search className="size-4"/> Search</button>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-white/80"><span className="inline-flex items-center gap-1"><ShieldCheck className="size-4 text-gold"/> Listings reviewed before publication</span><span>Owners and estate agents welcome</span></div>
      </div>
    </section>

    <section id="property-results" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Property marketplace</p><h2 className="mt-2 text-2xl font-extrabold text-navy md:text-3xl">Properties across Zimbabwe</h2><p className="mt-2 text-sm text-muted-foreground">{listings.length === 0 ? "Coming soon" : `${visible.length} visible advert(s)`}</p></div>
        <Link to="/list" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-white">Advertise property <ArrowRight className="size-4"/></Link>
      </div>
      {isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading properties...</p> : error ? <p role="alert" className="py-12 text-center text-sm text-destructive">Properties could not be loaded. Please refresh and try again.</p> : visible.length === 0 ? (
        <div className="mt-7 rounded-3xl border border-dashed border-border bg-surface-muted px-6 py-14 text-center"><Building2 className="mx-auto size-10 text-primary"/><h3 className="mt-4 text-xl font-extrabold text-navy">{listings.length === 0 ? "Property listings coming soon" : "No matching properties yet"}</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{listings.length === 0 ? "We are preparing this section. Property owners and agents can submit listings now; approved listings will appear here when available." : "Try another location or property type."}</p><Link to="/list" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white">List a property <ArrowRight className="size-4"/></Link></div>
      ) : <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((listing) => {
          const details = listing.details && typeof listing.details === "object" && !Array.isArray(listing.details) ? listing.details as Record<string, unknown> : {};
          const transaction = details["transaction_type"] === "sale" ? "For sale" : details["transaction_type"] === "lease" ? "For lease" : "For rent";
          const features = [
            typeof details["bedrooms"] === "number" && details["bedrooms"] > 0 ? {label:String(details["bedrooms"]), icon:BedDouble, suffix:"beds"} : null,
            typeof details["bathrooms"] === "number" && details["bathrooms"] > 0 ? {label:String(details["bathrooms"]), icon:Bath, suffix:"baths"} : null,
            typeof details["land_size"] === "string" && details["land_size"] ? {label:details["land_size"], icon:Ruler, suffix:""} : null,
          ].filter(Boolean) as {label:string;icon:typeof BedDouble;suffix:string}[];
          return <article id={`listing-${listing.id}`} key={listing.id} className={`group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-card ${listing.isPromoted ? "live-card" : ""}`}>
            <div className="relative">
              {listing.photoUrls[0] ? <img src={listing.photoUrls[0]} alt={listing.title} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"/> : <div className="grid aspect-[16/10] place-items-center bg-surface-muted"><Building2 className="size-10 text-primary/50"/></div>}
              <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1.5 text-xs font-extrabold text-forest-deep">{transaction}</span>
              {listing.isPromoted && <span className="absolute right-3 top-3 rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-white">Featured</span>}
              {listing.photoUrls.length > 1 && <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold text-white">{listing.photoUrls.length} photos</span>}
            </div>
            <div className="p-5">
              <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-primary"><MapPin className="size-3.5"/>{listing.suburb ? listing.suburb + ", " : ""}{listing.city}</p>
              <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">{listing.advertiser.imageUrl ? <img src={listing.advertiser.imageUrl} alt="" className="size-9 rounded-full border border-border object-contain" /> : <div className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{listing.advertiser.name.slice(0,1).toUpperCase()}</div>}<div className="min-w-0"><p className="truncate text-sm font-bold text-navy">{listing.advertiser.name}</p><p className="text-[11px] text-muted-foreground">Advertiser</p></div></div>
              <h3 className="mt-2 text-lg font-extrabold text-navy">{listing.title}</h3>{listing.isShowcase && <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">Launch showcase — illustrative advert. Not a real property.</p>}
              <p className="mt-2 text-lg font-extrabold text-primary">{listing.price_label || "Price on enquiry"}</p>
              <div className="mt-3 flex flex-wrap gap-2">{typeof details["property_type"] === "string" && <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-navy">{details["property_type"]}</span>}{features.map((feature) => <span key={feature.label+feature.suffix} className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-navy"><feature.icon className="size-3.5"/>{feature.label} {feature.suffix}</span>)}</div>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{listing.description}</p>{listing.isShowcase ? <p className="mt-4 text-xs font-bold text-amber-800">Enquiries are disabled for this sample.</p> : <><Link to="/request" search={{listingId:listing.id,requestType:"property_viewing",title:listing.title,location:[listing.suburb,listing.city].filter(Boolean).join(", ")}} className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white">Request a viewing</Link><div className="mt-3"><MessageAdvertiserButton listingId={listing.id} label="Message advertiser"/></div><div className="mt-5 border-t border-border pt-4">{contacts[listing.id] ? <a href={`tel:${contacts[listing.id]}`} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white">Call advertiser</a> : <Button size="sm" variant="outline" onClick={() => void revealContact(listing.id)}>Show advertiser contact</Button>}{contactError && !contacts[listing.id] && <p className="mt-2 text-xs text-muted-foreground">{contactError} <Link to="/auth" search={{next:"rentals"}} className="font-bold text-primary underline">Sign in</Link></p>}</div></>}
            </div>
          </article>;
        })}
      </div>}
    </section>

    <section className="border-y border-border bg-surface-muted">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2 md:items-center lg:px-8">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">For property professionals</p><h2 className="mt-2 text-2xl font-extrabold text-navy">Are you an estate agent or property specialist?</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Create a professional HomeStaff profile to help owners, buyers, tenants and property investors find your services.</p></div>
        <div className="flex flex-wrap gap-3"><Link to="/workers" search={{category:"estate_agent"}} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white">Find estate agents <ArrowRight className="size-4"/></Link><Link to="/register" className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy">Create professional profile</Link></div>
      </div>
    </section>
  </main>;
}
