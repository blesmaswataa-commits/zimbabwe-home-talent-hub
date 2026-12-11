import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { ArrowRight, ClipboardList, MapPin, Search, ShieldCheck, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApprovedServiceListings, getServiceListingContact } from "@/lib/service-listings.functions";
import { meta } from "@/components/site/page";
import { MessageAdvertiserButton } from "@/components/site/message-advertiser-button";

export const Route = createFileRoute("/home-services")({
  head: () => meta("Home Services & Repairs in Zimbabwe | HomeStaff", "Find cleaning, gardening, plumbing, electrical, repairs and other home service providers in Zimbabwe."),
  component: HomeServicesMarketplace,
});

const inputClass = "h-12 w-full rounded-xl border border-white/20 bg-white px-3 text-sm font-semibold text-navy outline-none focus:border-gold";
const serviceTypes = ["All services", "Builders and building contractors", "Bricklayers", "Architects", "Quantity surveyors", "Civil and structural engineers", "Carpenters", "Roofers", "Cleaning", "Laundry", "Gardening", "Plumbing", "Electrical", "Painting", "Tilers", "Plasterers and ceiling installers", "Welders and metal fabricators", "Hardware stores and building suppliers", "Cement, bricks and roofing suppliers", "Paint and tile shops", "Solar installers", "Borehole drilling", "Fencing and gates", "Security systems", "Handyman / repairs", "Pest control", "Moving / removals", "Pool maintenance", "Appliance repair", "Other"];

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = (n: number) => n * Math.PI / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

function HomeServicesMarketplace() {
  const load = useServerFn(getApprovedServiceListings);
  const getContact = useServerFn(getServiceListingContact);
  const [location, setLocation] = useState("");
  const [nearby, setNearby] = useState<{ lat: number; lng: number } | null>(null);
  const [nearbyStatus, setNearbyStatus] = useState("");
  const [radius, setRadius] = useState("25");
  const [type, setType] = useState("All services");
  const [contacts, setContacts] = useState<Record<string, string>>({});
  const [contactError, setContactError] = useState("");
  const { data: listings = [], isLoading, error } = useQuery({
    queryKey: ["home-services-marketplace"],
    queryFn: () => load({ data: { listingType: "home_service" } }),
  });

  function findNearby() {
    setNearbyStatus("Requesting your location permission...");
    if (!navigator.geolocation) {
      setNearbyStatus("Location is not supported by this browser. Search by town or suburb instead.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setNearby({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocation("");
        setNearbyStatus("Nearby mode is on. Only providers with a saved approximate map pin can be distance-ranked.");
      },
      () => setNearbyStatus("Location access was not granted. You can still search by city or suburb."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  const visible = useMemo(() => {
    return listings.map((listing) => {
      const details = listing.details && typeof listing.details === "object" && !Array.isArray(listing.details)
        ? listing.details as Record<string, unknown> : {};
      const place = [listing.city, listing.suburb, typeof details["areas_served"] === "string" ? details["areas_served"] : ""].join(" ").toLowerCase();
      const lat = typeof details["service_latitude"] === "number" ? details["service_latitude"] : null;
      const lng = typeof details["service_longitude"] === "number" ? details["service_longitude"] : null;
      const distance = nearby && lat !== null && lng !== null ? distanceKm(nearby, { lat, lng }) : null;
      return { listing, details, place, distance };
    }).filter(({ details, place, distance }) =>
      (!location.trim() || place.includes(location.trim().toLowerCase())) &&
      (type === "All services" || details["service_type"] === type) &&
      (!nearby || (distance !== null && distance <= Number(radius)))
    ).sort((a, b) => nearby ? (a.distance ?? Infinity) - (b.distance ?? Infinity) : 0);
  }, [listings, location, type, nearby, radius]);

  async function revealContact(id: string) {
    setContactError("");
    try {
      const result = await getContact({ data: { listingId: id } });
      setContacts((old) => ({ ...old, [id]: result.phone }));
    } catch {
      setContactError("Sign in to view provider contact details.");
    }
  }

  return <main className="min-h-screen bg-background">
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute -right-20 -top-24 size-96 rounded-full border-[36px] border-gold/20" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <Link to="/explore" className="text-sm font-semibold text-white/75 hover:text-white">← Explore HomeStaff</Link>
        <div className="mt-7 flex size-14 items-center justify-center rounded-2xl bg-gold text-forest-deep"><Wrench className="size-7" /></div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-gold">HomeStaff home services</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">Find trusted help for your home.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">Discover local cleaners, gardeners, plumbers, electricians, repair specialists and other home-service providers.</p>
        <div className="mt-8 grid gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-sm sm:grid-cols-[1fr_1fr_auto]">
          <input aria-label="Location" className={inputClass} value={location} onChange={(e) => { setLocation(e.target.value); setNearby(null); setNearbyStatus(""); }} placeholder="City, suburb or service area" />
          <select aria-label="Service category" className={inputClass} value={type} onChange={(e) => setType(e.target.value)}>{serviceTypes.map((t) => <option key={t}>{t}</option>)}</select>
          <button type="button" onClick={() => document.getElementById("service-results")?.scrollIntoView({ behavior: "smooth" })} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep"><Search className="size-4" />Search</button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" onClick={findNearby} className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/40 px-4 text-sm font-bold text-white"><MapPin className="size-4" />Find near me</button>
          <label className="text-sm text-white/90">Within <select aria-label="Search radius" value={radius} onChange={(e) => setRadius(e.target.value)} className="ml-1 rounded-lg bg-white px-2 py-2 text-navy"><option value="5">5 km</option><option value="10">10 km</option><option value="25">25 km</option><option value="50">50 km</option><option value="100">100 km</option></select></label>
        </div>
        {nearbyStatus && <p role="status" className="mt-2 text-sm text-white/85">{nearbyStatus}</p>}
        <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-white/80"><span className="inline-flex items-center gap-1"><ShieldCheck className="size-4 text-gold" />Genuine providers are reviewed before publication; launch examples are labelled.</span><span>Agree scope, timing and price before work starts</span></div>
      </div>
    </section>
    <section id="service-results" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Find a provider</p><h2 className="mt-2 text-2xl font-extrabold text-navy md:text-3xl">Home services near you</h2><p className="mt-2 text-sm text-muted-foreground">{visible.length} matching service advert(s)</p></div><Link to="/list" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-white">List your service <ArrowRight className="size-4" /></Link></div>
      {isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading providers...</p> : error ? <p role="alert" className="py-12 text-center text-sm text-destructive">Providers could not be loaded. Please refresh and try again.</p> : visible.length === 0 ? <div className="mt-7 rounded-3xl border border-dashed border-border bg-surface-muted px-6 py-14 text-center"><ClipboardList className="mx-auto size-10 text-primary" /><h3 className="mt-4 text-xl font-extrabold text-navy">No matching providers yet</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Try another service or area. If nearby mode is on, expand the radius or search by town. Providers need an approximate service-area pin to appear in distance results.</p><Link to="/list" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white">Add your service <ArrowRight className="size-4" /></Link></div> : <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(({ listing, details, distance }) => <article id={`listing-${listing.id}`} key={listing.id} className={`group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-card ${listing.isPromoted ? "live-card" : ""}`}>
          <div className="relative">{listing.photoUrls[0] ? <img src={listing.photoUrls[0]} alt={listing.title} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]" /> : <div className="grid aspect-[16/10] place-items-center bg-surface-muted"><Wrench className="size-10 text-primary/50" /></div>}<span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1.5 text-xs font-extrabold text-forest-deep">{typeof details["service_type"] === "string" ? details["service_type"] : "Home service"}</span>{listing.isPromoted && <span className="absolute right-3 top-3 rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-white">Featured</span>}</div>
          <div className="p-5"><p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-primary"><MapPin className="size-3.5" />{listing.suburb ? listing.suburb + ", " : ""}{listing.city}{distance !== null ? ` · ${distance.toFixed(1)} km away` : ""}</p>
            <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">{listing.advertiser.imageUrl ? <img src={listing.advertiser.imageUrl} alt="" className="size-9 rounded-full border border-border object-contain" /> : <div className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{listing.advertiser.name.slice(0, 1).toUpperCase()}</div>}<div className="min-w-0"><p className="truncate text-sm font-bold text-navy">{listing.advertiser.name}</p><p className="text-[11px] text-muted-foreground">Advertiser</p></div></div>
            <h3 className="mt-2 text-lg font-extrabold text-navy">{listing.title}</h3>{listing.isShowcase&&<p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">Launch showcase — illustrative advert. No service is being offered.</p>}<p className="mt-2 text-lg font-extrabold text-primary">{listing.price_label || "Request a quotation"}</p><p className="mt-2 text-xs font-semibold text-muted-foreground">Areas served: {typeof details["areas_served"] === "string" ? details["areas_served"] : "Confirm with provider"}</p><p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{listing.description}</p>
            {listing.isShowcase?<p className="mt-4 text-xs font-bold text-amber-800">Quote requests and contact are disabled for this sample.</p>:<><Link to="/request" search={{ listingId: listing.id, requestType: "service_quote", title: listing.title, location: [listing.suburb, listing.city].filter(Boolean).join(", ") }} className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white">Request a quote</Link><div className="mt-3"><MessageAdvertiserButton listingId={listing.id} label="Message provider" /></div><div className="mt-5 border-t border-border pt-4">{contacts[listing.id] ? <a href={`tel:${contacts[listing.id]}`} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white">Call provider</a> : <Button size="sm" variant="outline" onClick={() => void revealContact(listing.id)}>Contact provider</Button>}{contactError && !contacts[listing.id] && <p className="mt-2 text-xs text-muted-foreground">{contactError} <Link to="/auth" search={{ next: "home-services" }} className="font-bold text-primary underline">Sign in</Link></p>}</div></>}
          </div>
        </article>)}
      </div>}
    </section>
    <section className="border-y border-border bg-surface-muted"><div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2 md:items-center lg:px-8"><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">For service professionals</p><h2 className="mt-2 text-2xl font-extrabold text-navy">Grow your home-service business</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Create a listing, describe your services and areas covered, and let nearby customers find you. You can also prepare itemised customer quotations using our free quotation builder.</p></div><div className="flex flex-wrap gap-3"><Link to="/list" className="inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white">Advertise your service <ArrowRight className="size-4" /></Link><Link to="/quote-builder" className="inline-flex h-11 w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-primary">Create a quotation</Link><Link to="/quote-compare" className="inline-flex h-11 w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-primary">Compare quotations</Link><Link to="/deal-adviser" className="inline-flex h-11 w-fit items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-primary">Check a deal</Link></div></div></section>
  </main>;
}
