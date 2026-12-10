import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Send, ShieldCheck } from "lucide-react";
import { createServiceListingRequest } from "@/lib/service-listings.functions";
import { meta } from "@/components/site/page";

type RequestType = "property_viewing" | "accommodation_booking" | "service_quote" | "seller_enquiry";
export const Route = createFileRoute("/request")({
  validateSearch: (search: Record<string, unknown>) => ({
    listingId: typeof search["listingId"] === "string" ? search["listingId"] : "",
    requestType: typeof search["requestType"] === "string" ? search["requestType"] as RequestType : "seller_enquiry",
    title: typeof search["title"] === "string" ? search["title"] : "HomeStaff listing",
    location: typeof search["location"] === "string" ? search["location"] : "",
  }),
  head: () => meta("Send an enquiry | HomeStaff Zimbabwe", "Contact a HomeStaff property owner, host, seller or service provider."),
  component: RequestPage,
});
const labels: Record<RequestType,string> = {
  property_viewing: "Request a property viewing",
  accommodation_booking: "Request an accommodation booking",
  service_quote: "Request a service quotation",
  seller_enquiry: "Enquire about this item",
};
function RequestPage() {
  const { listingId, requestType, title, location } = Route.useSearch();
  const navigate = useNavigate();
  const submit = useServerFn(createServiceListingRequest);
  const [message,setMessage]=useState("");
  const [when,setWhen]=useState("");
  const [partySize,setPartySize]=useState("2");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [sent,setSent]=useState(false);
  const [authReady,setAuthReady]=useState(false);
  const [signedIn,setSignedIn]=useState(false);
  useEffect(()=>{let active=true;void supabase.auth.getUser().then(({data})=>{if(active){setSignedIn(!!data.user);setAuthReady(true);}}).catch(()=>{if(active)setAuthReady(true);});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(active){setSignedIn(!!session?.user);setAuthReady(true);}});return()=>{active=false;subscription.unsubscribe();};},[]);
  async function send(e:React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await submit({data:{
        listingId, requestType, message,
        ...(when ? {requestedFor:new Date(when).toISOString()} : {}),
        ...(requestType==="accommodation_booking" ? {partySize:Number(partySize)} : {}),
      }});
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your request. Please sign in and try again.");
    } finally { setBusy(false); }
  }
  if (!listingId) return <main className="mx-auto max-w-xl px-4 py-16"><h1 className="text-2xl font-extrabold text-navy">Listing not selected</h1><Link to="/explore" className="mt-4 inline-flex text-primary underline">Browse HomeStaff</Link></main>;
  return <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 md:py-16">
    <Link to="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4"/>Back to Explore</Link>
    <div className="mt-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Send className="size-6"/></div>
      <p className="mt-5 text-xs font-extrabold uppercase tracking-widest text-primary">HomeStaff requests</p>
      <h1 className="mt-2 text-2xl font-extrabold text-navy">{labels[requestType]}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{title}{location ? " · "+location : ""}</p>
      {!authReady ? <p className="mt-7 text-sm text-muted-foreground">Checking your account…</p> : !signedIn ? <section className="mt-7 rounded-2xl border border-border bg-surface-muted p-5"><h2 className="font-extrabold text-navy">Sign in to send this request</h2><p className="mt-2 text-sm text-muted-foreground">Your request will be linked to your HomeStaff account so you can track replies.</p><button type="button" onClick={()=>void navigate({to:"/auth",search:{next:"requests"}})} className="mt-4 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 font-bold text-white">Sign in or create account</button></section> : sent ? <div className="mt-7 rounded-2xl bg-emerald-50 p-5 text-emerald-900"><h2 className="font-extrabold">Request sent successfully</h2><p className="mt-2 text-sm">The listing owner can now respond. Track progress in your HomeStaff account.</p><Link to="/requests" className="mt-4 inline-flex font-bold underline">View my requests</Link></div> :
      <form onSubmit={send} className="mt-7 space-y-5">
        <label className="block"><span className="mb-2 block text-sm font-bold text-navy">Message to the owner</span><textarea required minLength={10} maxLength={3000} rows={5} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Introduce yourself and explain what you need..." className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary"/></label>
        {requestType==="accommodation_booking" && <label className="block"><span className="mb-2 block text-sm font-bold text-navy">Number of guests</span><input type="number" min="1" max="50" required value={partySize} onChange={e=>setPartySize(e.target.value)} className="h-12 w-full rounded-xl border border-border bg-background px-3"/></label>}
        {requestType!=="seller_enquiry" && <label className="block"><span className="mb-2 block text-sm font-bold text-navy">{requestType==="accommodation_booking"?"Preferred check-in / booking date":"Preferred date and time"}</span><input type="datetime-local" value={when} onChange={e=>setWhen(e.target.value)} className="h-12 w-full rounded-xl border border-border bg-background px-3"/></label>}
        {error && <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{error} {error.toLowerCase().includes("sign") && <Link to="/auth" search={{next:"requests"}} className="font-bold underline">Sign in</Link>}</div>}
        <div className="rounded-xl bg-surface-muted p-3 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mr-1 inline size-4 text-primary"/>Your request is shared only with the listing owner and HomeStaff administrators. Do not send passwords or payment details.</div>
        <button disabled={busy} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-bold text-white disabled:opacity-60">{busy?"Sending...":"Send request"}<Send className="size-4"/></button>
      </form>}
    </div>
  </main>;
}
