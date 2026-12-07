import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw, Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAdminServiceListingRequests } from "@/lib/service-listings.functions";

const labels:Record<string,string>={property_viewing:"Property viewing",accommodation_booking:"Accommodation booking",service_quote:"Service quotation",seller_enquiry:"Seller enquiry"};
export function AdminServiceRequests(){
 const load=useServerFn(getAdminServiceListingRequests);
 const {data=[],isLoading,error,refetch}=useQuery({queryKey:["admin-service-requests"],queryFn:()=>load()});
 const pending=data.filter(r=>r.status==="pending").length;
 return <div>
  <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-navy">Customer enquiries and bookings</h2><p className="mt-1 text-sm text-muted-foreground">{pending} awaiting a response · {data.length} total requests</p></div><Button variant="outline" size="sm" onClick={()=>void refetch()}><RefreshCw className="size-4"/>Refresh</Button></div>
  {isLoading?<p className="py-8 text-sm text-muted-foreground">Loading requests...</p>:error?<p role="alert" className="py-8 text-sm text-destructive">Could not load customer requests.</p>:data.length===0?<div className="mt-5 rounded-xl border border-dashed border-border p-8 text-center"><Inbox className="mx-auto size-8 text-primary"/><p className="mt-3 text-sm text-muted-foreground">No customer enquiries have been submitted yet.</p></div>:<div className="mt-5 grid gap-3">{data.map((r:any)=>{const l=Array.isArray(r.service_listings)?r.service_listings[0]:r.service_listings;return <article key={r.id} className="rounded-xl border border-border p-4"><div className="flex flex-wrap justify-between gap-2"><div><p className="text-xs font-bold uppercase tracking-wide text-primary">{labels[r.request_type]??r.request_type}</p><h3 className="mt-1 font-bold text-navy">{l?.title??"Listing"}</h3><p className="text-xs text-muted-foreground">{[l?.suburb,l?.city].filter(Boolean).join(", ")}</p></div><span className="h-fit rounded-full bg-surface-muted px-3 py-1 text-xs font-bold capitalize">{r.status}</span></div><p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{r.message}</p><p className="mt-2 text-xs text-muted-foreground">Requester: {r.requester_id} · Owner: {r.owner_id}</p><p className="mt-1 text-xs text-muted-foreground">Submitted {new Date(r.created_at).toLocaleString()}</p>{r.owner_response&&<p className="mt-2 rounded-lg bg-surface-muted p-3 text-sm"><strong>Owner response:</strong> {r.owner_response}</p>}</article>})}</div>}
 </div>;
}
