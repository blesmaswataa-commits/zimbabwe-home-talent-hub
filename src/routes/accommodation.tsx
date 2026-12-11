import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Clock3, MapPin, ShieldCheck, Users, Wifi, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApprovedServiceListings, getServiceListingContact } from "@/lib/service-listings.functions";
import { meta } from "@/components/site/page";
import { MessageAdvertiserButton } from "@/components/site/message-advertiser-button";

export const Route = createFileRoute("/accommodation")({
  head: () => meta("Hotels, Lodges & Guesthouses in Zimbabwe | HomeStaff", "Discover hotels, lodges, guesthouses and holiday homes across Zimbabwe."),
  component: AccommodationMarketplace,
});

const inputClass = "h-12 w-full rounded-xl border border-white/20 bg-white px-3 text-sm font-semibold text-navy outline-none focus:border-gold";
const types = ["All accommodation", "Hotel", "Lodge", "Guesthouse", "Bed and breakfast", "Self-catering", "Holiday home", "Camping / caravan site", "Backpacker / hostel"];

function AccommodationMarketplace() {
  const load = useServerFn(getApprovedServiceListings);
  const getContact = useServerFn(getServiceListingContact);
  const [destination, setDestination] = useState("");
  const [type, setType] = useState("All accommodation");
  const [guests, setGuests] = useState("any");
  const [contacts, setContacts] = useState<Record<string,string>>({});
  const [contactError, setContactError] = useState("");
  const {data: listings = [], isLoading, error} = useQuery({
    queryKey:["accommodation-marketplace"],
    queryFn:()=>load({data:{listingType:"accommodation"}}),
  });
  const visible = useMemo(()=>listings.filter((listing)=>{
    const d = listing.details && typeof listing.details === "object" && !Array.isArray(listing.details) ? listing.details as Record<string,unknown> : {};
    const place = [listing.city,listing.suburb].filter(Boolean).join(" ").toLowerCase();
    const count = typeof d["max_guests"] === "number" ? d["max_guests"] : 0;
    return (!destination.trim() || place.includes(destination.trim().toLowerCase())) &&
      (type === "All accommodation" || d["accommodation_type"] === type) &&
      (guests === "any" || count >= Number(guests));
  }),[listings,destination,type,guests]);
  async function revealContact(id:string) {
    setContactError("");
    try { const result=await getContact({data:{listingId:id}}); setContacts(old=>({...old,[id]:result.phone})); }
    catch { setContactError("Sign in to view accommodation contact details."); }
  }
  return <main className="min-h-screen bg-background">
    <section className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="absolute -right-20 -top-24 size-96 rounded-full border-[36px] border-gold/20" aria-hidden="true"/>
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <Link to="/explore" className="text-sm font-semibold text-white/75 hover:text-white">← Explore HomeStaff</Link>
        <div className="mt-7 flex size-14 items-center justify-center rounded-2xl bg-gold text-forest-deep"><CalendarDays className="size-7"/></div>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.2em] text-gold">HomeStaff stays</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">Your next stay starts here.</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-white/85">Discover hotels, lodges, guesthouses and holiday homes. Compare locations, room types and facilities before contacting the host.</p>
        <div className="mt-8 grid gap-3 rounded-2xl bg-white/10 p-3 backdrop-blur-sm sm:grid-cols-[1fr_1fr_1fr_auto]">
          <input aria-label="Destination" className={inputClass} value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Destination or town"/>
          <select aria-label="Accommodation type" className={inputClass} value={type} onChange={e=>setType(e.target.value)}>{types.map(t=><option key={t}>{t}</option>)}</select>
          <select aria-label="Guest capacity" className={inputClass} value={guests} onChange={e=>setGuests(e.target.value)}><option value="any">Any guest capacity</option><option value="1">At least 1 guest</option><option value="2">At least 2 guests</option><option value="4">At least 4 guests</option><option value="6">At least 6 guests</option><option value="10">At least 10 guests</option></select>
          <button type="button" onClick={()=>document.getElementById("stay-results")?.scrollIntoView({behavior:"smooth"})} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep"><Search className="size-4"/> Search</button>
        </div>
        <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-white/80"><span className="inline-flex items-center gap-1"><ShieldCheck className="size-4 text-gold"/> Listings reviewed before publication</span><span>Confirm availability and rates directly with each host</span></div>
      </div>
    </section>
    <section id="stay-results" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Places to stay</p><h2 className="mt-2 text-2xl font-extrabold text-navy md:text-3xl">Accommodation across Zimbabwe</h2><p className="mt-2 text-sm text-muted-foreground">{listings.length === 0 ? "Coming soon" : `${visible.length} visible advert(s)`}</p></div><Link to="/list" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-extrabold text-white">List your accommodation <ArrowRight className="size-4"/></Link></div>
      {isLoading ? <p className="py-12 text-center text-sm text-muted-foreground">Loading accommodation...</p> : error ? <p role="alert" className="py-12 text-center text-sm text-destructive">Accommodation could not be loaded. Please refresh and try again.</p> : visible.length===0 ? <div className="mt-7 rounded-3xl border border-dashed border-border bg-surface-muted px-6 py-14 text-center"><CalendarDays className="mx-auto size-10 text-primary"/><h3 className="mt-4 text-xl font-extrabold text-navy">{listings.length === 0 ? "Accommodation listings coming soon" : "No matching stays yet"}</h3><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">{listings.length === 0 ? "We are preparing this section. Hotels, lodges and accommodation providers can submit listings now; approved stays will appear here when available." : "Try another destination or change your filters."}</p><Link to="/list" className="mt-5 inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white">Add accommodation <ArrowRight className="size-4"/></Link></div> : <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map(listing=>{
          const d=listing.details && typeof listing.details==="object" && !Array.isArray(listing.details)?listing.details as Record<string,unknown>:{};
          const amenityList=Array.isArray(d["amenities"])?d["amenities"].filter((v):v is string=>typeof v==="string").slice(0,5):[];
          return <article id={`listing-${listing.id}`} key={listing.id} className={`group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-card ${listing.isPromoted ? "live-card" : ""}`}>
            <div className="relative">{listing.photoUrls[0]?<img src={listing.photoUrls[0]} alt={listing.title} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.02]"/>:<div className="grid aspect-[16/10] place-items-center bg-surface-muted"><CalendarDays className="size-10 text-primary/50"/></div>}<span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1.5 text-xs font-extrabold text-forest-deep">{typeof d["accommodation_type"]==="string"?d["accommodation_type"]:"Stay"}</span>{listing.isPromoted&&<span className="absolute right-3 top-3 rounded-full bg-primary px-3 py-1.5 text-xs font-extrabold text-white">Featured</span>}{listing.photoUrls.length>1&&<span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-bold text-white">{listing.photoUrls.length} photos</span>}</div>
            <div className="p-5"><p className="flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-primary"><MapPin className="size-3.5"/>{listing.suburb?listing.suburb+", ":""}{listing.city}</p><div className="mt-3 flex items-center gap-2 border-t border-border pt-3">{listing.advertiser.imageUrl ? <img src={listing.advertiser.imageUrl} alt="" className="size-9 rounded-full border border-border object-contain" /> : <div className="grid size-9 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{listing.advertiser.name.slice(0,1).toUpperCase()}</div>}<div className="min-w-0"><p className="truncate text-sm font-bold text-navy">{listing.advertiser.name}</p><p className="text-[11px] text-muted-foreground">Advertiser</p></div></div><h3 className="mt-2 text-lg font-extrabold text-navy">{listing.title}</h3>{listing.isShowcase && <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900">Launch showcase — illustrative advert. Not a real booking offer.</p>}<p className="mt-2 text-lg font-extrabold text-primary">{listing.price_label||"Rate on enquiry"}</p><div className="mt-3 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-navy"><Users className="size-3.5"/>Up to {typeof d["max_guests"]==="number"?d["max_guests"]:"—"} guests</span>{typeof d["room_type"]==="string"&&<span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-semibold text-navy">{d["room_type"].replaceAll("_"," ")}</span>}</div>
              {amenityList.length>0&&<div className="mt-3 flex flex-wrap gap-1.5">{amenityList.map(a=><span key={a} className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">{a}</span>)}</div>}
              <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1"><Clock3 className="size-3.5"/>Check-in {typeof d["check_in_time"]==="string"?d["check_in_time"]:"Confirm"}</span><span>Check-out {typeof d["check_out_time"]==="string"?d["check_out_time"]:"Confirm"}</span></div>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">{listing.description}</p>{listing.isShowcase ? <p className="mt-4 text-xs font-bold text-amber-800">Booking and contact actions are disabled for this sample.</p> : <><Link to="/request" search={{listingId:listing.id,requestType:"accommodation_booking",title:listing.title,location:[listing.suburb,listing.city].filter(Boolean).join(", ")}} className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white">Request booking</Link><div className="mt-3"><MessageAdvertiserButton listingId={listing.id} label="Message host"/></div><div className="mt-5 border-t border-border pt-4">{contacts[listing.id]?<a href={`tel:${contacts[listing.id]}`} className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-bold text-white">Call accommodation</a>:<Button size="sm" variant="outline" onClick={()=>void revealContact(listing.id)}>Contact host</Button>}{contactError&&!contacts[listing.id]&&<p className="mt-2 text-xs text-muted-foreground">{contactError} <Link to="/auth" search={{next:"accommodation"}} className="font-bold text-primary underline">Sign in</Link></p>}</div></>}
            </div>
          </article>;
        })}
      </div>}
    </section>
    <section className="border-y border-border bg-surface-muted"><div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-2 md:items-center lg:px-8"><div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Accommodation providers</p><h2 className="mt-2 text-2xl font-extrabold text-navy">Welcome more guests with HomeStaff</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Hotels, lodges, guesthouses and holiday-home hosts can create a listing and manage enquiries directly.</p></div><Link to="/list" className="inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white">List your accommodation <ArrowRight className="size-4"/></Link></div></section>
  </main>;
}
