import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowLeft, Inbox, CheckCircle2, XCircle, Clock3 } from "lucide-react";
import { getMyServiceListingRequests, respondToServiceListingRequest, cancelServiceListingRequest } from "@/lib/service-listings.functions";
import { meta } from "@/components/site/page";

export const Route=createFileRoute("/_authenticated/requests")({
  head:()=>({meta:[...meta("My requests | HomeStaff Zimbabwe","Manage enquiries, viewing requests, bookings and quotations.").meta,{name:"robots",content:"noindex"}]}),
  component:RequestsPage,
});
const typeLabels:Record<string,string>={property_viewing:"Property viewing",accommodation_booking:"Accommodation booking",service_quote:"Service quotation",seller_enquiry:"Seller enquiry"};
function RequestsPage(){
 const load=useServerFn(getMyServiceListingRequests),respond=useServerFn(respondToServiceListingRequest),cancel=useServerFn(cancelServiceListingRequest);
 const qc=useQueryClient();const {data=[],isLoading,error}=useQuery({queryKey:["my-service-requests"],queryFn:()=>load()});
 const [response,setResponse]=useState<Record<string,string>>({});const [busy,setBusy]=useState<string|null>(null);const [message,setMessage]=useState("");
 async function act(id:string,fn:()=>Promise<unknown>){setBusy(id);setMessage("");try{await fn();await qc.invalidateQueries({queryKey:["my-service-requests"]});setMessage("Request updated.");}catch(e){setMessage(e instanceof Error?e.message:"Could not update request.");}finally{setBusy(null);}}
 return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 md:py-14">
  <Link to="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4"/>My account</Link>
  <p className="mt-6 text-xs font-extrabold uppercase tracking-widest text-primary">HomeStaff inbox</p><h1 className="mt-2 text-3xl font-extrabold text-navy">My requests</h1><p className="mt-2 text-sm text-muted-foreground">See requests you have sent and enquiries received about your listings.</p>
  {message&&<p role="status" className="mt-4 rounded-xl bg-surface-muted p-3 text-sm">{message}</p>}
  {isLoading?<p className="py-12 text-center text-muted-foreground">Loading requests...</p>:error?<p role="alert" className="py-12 text-center text-destructive">Requests could not be loaded.</p>:data.length===0?<div className="mt-8 rounded-2xl border border-dashed border-border bg-surface-muted p-10 text-center"><Inbox className="mx-auto size-10 text-primary"/><h2 className="mt-4 text-xl font-extrabold text-navy">No requests yet</h2><p className="mt-2 text-sm text-muted-foreground">When you enquire about a listing or receive a customer request, it will appear here.</p><Link to="/explore" className="mt-4 inline-flex font-bold text-primary underline">Explore HomeStaff</Link></div>:<div className="mt-8 grid gap-4">{data.map((r:any)=>{const incoming=r.owner_id!==r.requester_id;const listing=Array.isArray(r.service_listings)?r.service_listings[0]:r.service_listings;return <article key={r.id} className="rounded-2xl border border-border bg-card p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-primary">{typeLabels[r.request_type]??"Enquiry"} · {incoming?"Received":"Sent"}</p><h2 className="mt-1 text-lg font-extrabold text-navy">{listing?.title??"HomeStaff listing"}</h2><p className="mt-1 text-sm text-muted-foreground">{[listing?.suburb,listing?.city].filter(Boolean).join(", ")}</p></div><span className="rounded-full bg-surface-muted px-3 py-1.5 text-xs font-bold capitalize">{r.status}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{r.message}</p>{r.requested_for&&<p className="mt-2 text-xs text-muted-foreground">Preferred: {new Date(r.requested_for).toLocaleString()}</p>}{r.party_size&&<p className="mt-1 text-xs text-muted-foreground">Guests: {r.party_size}</p>}{r.owner_response&&<div className="mt-3 rounded-xl bg-surface-muted p-3 text-sm"><strong>Owner response:</strong> {r.owner_response}</div>}
 {r.status==="pending"&&incoming&&<div className="mt-4 space-y-3"><textarea rows={2} value={response[r.id]??""} onChange={e=>setResponse(old=>({...old,[r.id]:e.target.value}))} placeholder="Optional message to the customer" className="w-full rounded-xl border border-border bg-background p-3 text-sm"/><div className="flex flex-wrap gap-2"><button disabled={!!busy} onClick={()=>void act(r.id,()=>respond({data:{requestId:r.id,status:"accepted",response:response[r.id]??""}}))} className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white"><CheckCircle2 className="size-4"/>Accept</button><button disabled={!!busy} onClick={()=>void act(r.id,()=>respond({data:{requestId:r.id,status:"declined",response:response[r.id]??""}}))} className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-bold"><XCircle className="size-4"/>Decline</button></div></div>}
 {r.status==="pending"&&!incoming&&<button disabled={!!busy} onClick={()=>void act(r.id,()=>cancel({data:{requestId:r.id}}))} className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-bold"><Clock3 className="size-4"/>Cancel request</button>}
 </article>})}</div>}
 </main>;
}
