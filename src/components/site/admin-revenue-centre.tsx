import { useQuery,useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError,errorMessage } from "@/components/site/forms";
import { getAdminMonetizationOrders,reviewMonetizationOrder } from "@/lib/monetization.functions";

export function AdminRevenueCentre(){
 const qc=useQueryClient();
 const query=useQuery({queryKey:["admin-monetization"],queryFn:()=>getAdminMonetizationOrders()});
 const review=useServerFn(reviewMonetizationOrder);
 const [busy,setBusy]=useState<string|null>(null);
 const [error,setError]=useState<string|null>(null);
 const [notes,setNotes]=useState<Record<string,string>>({});
 async function decide(orderId:string,decision:"paid"|"rejected"){
  setBusy(orderId);setError(null);
  try{await review({data:{orderId,decision,adminNote:notes[orderId]??""}});await qc.invalidateQueries({queryKey:["admin-monetization"]});}
  catch(e){setError(errorMessage(e));}finally{setBusy(null);}
 }
 if(query.isLoading)return <p className="py-8 text-sm text-muted-foreground">Loading revenue records…</p>;
 if(query.error)return <FormError error={errorMessage(query.error)}/>;
 const data=query.data;
 const orders=data?.orders??[];
 const paid=orders.filter(o=>o.payment_status==="paid");
 const total=paid.reduce((sum,o)=>sum+Number(o.amount),0);
 return <section className="space-y-6">
  <div><h2 className="text-2xl font-bold text-navy">HomeStaff Revenue Centre</h2><p className="mt-1 text-sm text-muted-foreground">Review payment references, activate paid promotions and monitor business subscriptions.</p></div>
  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
   {[["Gross revenue",`$${total.toFixed(2)}`],["Orders",orders.length],["Awaiting review",orders.filter(o=>o.payment_status==="submitted").length],["Active promotions",(data?.promotions??[]).filter(p=>p.status==="active"&&new Date(p.ends_at)>new Date()).length]].map(([label,value])=><div key={label} className="rounded-xl border border-border p-4"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-2 text-xl font-extrabold text-navy">{value}</p></div>)}
  </div>
  <FormError error={error}/>
  <div><h3 className="text-lg font-bold text-navy">Payment orders</h3>{orders.length===0?<p className="mt-3 text-sm text-muted-foreground">No monetisation orders have been created.</p>:<div className="mt-3 space-y-3">{orders.map(o=><article key={o.id} className="rounded-xl border border-border p-4">
   <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-bold text-navy">{o.product_name}</p><p className="text-xs text-muted-foreground">Customer {o.user_id} · {new Date(o.created_at).toLocaleString()}</p><p className="mt-1 text-sm">Reference: <strong>{o.payment_reference||"Not submitted"}</strong></p>{o.customer_note&&<p className="text-sm text-muted-foreground">{o.customer_note}</p>}</div><div className="text-right"><p className="font-bold">${Number(o.amount).toFixed(2)} {o.currency}</p><p className="text-xs capitalize text-muted-foreground">{o.payment_status}</p></div></div>
   {o.payment_status==="submitted"&&<div className="mt-3"><input className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm" placeholder="Admin note (optional)" value={notes[o.id]??""} onChange={e=>setNotes(old=>({...old,[o.id]:e.target.value}))}/><div className="mt-2 flex gap-2"><Button disabled={busy===o.id} onClick={()=>void decide(o.id,"paid")}>Confirm payment received</Button><Button variant="outline" disabled={busy===o.id} onClick={()=>void decide(o.id,"rejected")}>Reject</Button></div></div>}
  </article>)}</div>}</div>
  <div><h3 className="text-lg font-bold text-navy">Pricing catalogue</h3><div className="mt-2 divide-y divide-border rounded-xl border border-border">{(data?.products??[]).map(p=><div key={p.id} className="flex flex-wrap justify-between gap-2 p-3"><span className="text-sm font-medium">{p.name}</span><span className="text-sm font-bold">${Number(p.price).toFixed(2)} · {p.is_active?"Active":"Inactive"}</span></div>)}</div><p className="mt-2 text-xs text-muted-foreground">Prices are currently maintained in the database catalogue. A dedicated editable price-settings form will be added after the payment workflow is tested.</p></div>
 </section>;
}
