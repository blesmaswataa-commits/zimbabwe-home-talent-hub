import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError, errorMessage } from "@/components/site/forms";
import { PageHeader, meta } from "@/components/site/page";
import { getMonetizationProducts, createMonetizationOrder, submitMonetizationPayment, getMyMonetizationOrders, getMyPromotionTargets } from "@/lib/monetization.functions";
import { marketplaceQuery } from "@/lib/marketplace.queries";

export const Route=createFileRoute("/_authenticated/billing")({
  head:()=>meta("Promotions and business plans — HomeStaff Zimbabwe","Promote approved HomeStaff listings or choose a business subscription.").meta,
  component:BillingPage
});
function BillingPage(){
  const qc=useQueryClient();
  const products=useQuery({queryKey:["monetization-products"],queryFn:()=>getMonetizationProducts()});
  const targets=useQuery({queryKey:["my-promotion-targets"],queryFn:()=>getMyPromotionTargets()});
  const orders=useQuery({queryKey:["my-monetization-orders"],queryFn:()=>getMyMonetizationOrders()});
  const market=useQuery(marketplaceQuery);
  const create=useServerFn(createMonetizationOrder);
  const submit=useServerFn(submitMonetizationPayment);
  const [productCode,setProductCode]=useState("");
  const [targetId,setTargetId]=useState("");
  const [orderId,setOrderId]=useState("");
  const [reference,setReference]=useState("");
  const [note,setNote]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<string|null>(null);
  const selected=products.data?.find(p=>p.product_code===productCode);
  const eligible=targets.data?.filter(t=>!selected || t.serviceArea===selected.service_area)??[];
  async function createOrder(){
    if(!selected)return;
    setBusy(true);setError(null);
    try{
      const target=eligible.find(t=>t.id===targetId);
      const order=await create({data:{productCode:selected.product_code,...(selected.product_kind==="promotion"&&target?{targetType:target.targetType,targetId:target.id}:{})}});
      setOrderId(order.id);
      await qc.invalidateQueries({queryKey:["my-monetization-orders"]});
    }catch(e){setError(errorMessage(e));}finally{setBusy(false);}
  }
  async function sendReference(){
    setBusy(true);setError(null);
    try{
      await submit({data:{orderId,paymentReference:reference,customerNote:note}});
      setOrderId("");setReference("");setNote("");
      await qc.invalidateQueries({queryKey:["my-monetization-orders"]});
    }catch(e){setError(errorMessage(e));}finally{setBusy(false);}
  }
  return <main className="mx-auto max-w-5xl px-4 py-8">
    <PageHeader eyebrow="HomeStaff billing" title="Promote your listing or grow your business">Basic accounts and ordinary approved listings remain free. Pay only for extra visibility and professional tools.</PageHeader>
    <section className="mt-8 rounded-2xl border border-border bg-card p-5">
      <h2 className="text-xl font-bold text-navy">Available promotions and plans</h2>
      {products.isLoading?<p className="mt-3 text-sm text-muted-foreground">Loading offers…</p>:<div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(products.data??[]).map(p=><button key={p.product_code} type="button" onClick={()=>{setProductCode(p.product_code);setTargetId("");setError(null);}} className={`rounded-xl border p-4 text-left transition ${productCode===p.product_code?"border-primary bg-primary/5":"border-border hover:border-primary/50"}`}>
          <span className="font-bold text-navy">{p.name}</span>
          <span className="mt-2 block text-2xl font-extrabold text-navy">${Number(p.price).toFixed(2)} <span className="text-xs font-semibold text-muted-foreground">{p.currency}</span></span>
          <span className="mt-1 block text-sm text-muted-foreground">{p.description}</span>
          <span className="mt-2 block text-xs font-semibold text-primary">{p.duration_days? `${p.duration_days} days`: "Subscription"}</span>
        </button>)}
      </div>}
      {selected?.product_kind==="promotion"&&<div className="mt-5">
        <label className="mb-2 block text-sm font-semibold text-navy">Choose an approved listing to promote</label>
        <select className="h-11 w-full rounded-lg border border-border bg-background px-3 text-sm" value={targetId} onChange={e=>setTargetId(e.target.value)}>
          <option value="">Select your listing</option>
          {eligible.map(t=><option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        {eligible.length===0&&<p className="mt-2 text-sm text-muted-foreground">You have no approved listings eligible for this offer yet. Submit a listing and wait for admin approval first.</p>}
      </div>}
      {selected&&<Button className="mt-5" disabled={busy||(selected.product_kind==="promotion"&&!targetId)} onClick={()=>void createOrder()}>{busy?"Please wait…":"Create payment order"}</Button>}
      <FormError error={error}/>
    </section>
    {orderId&&<section className="mt-5 rounded-2xl border border-primary/30 p-5">
      <h2 className="text-lg font-bold text-navy">Payment order created</h2>
      <p className="mt-2 text-sm text-muted-foreground">Order reference: <strong>{orderId}</strong></p>
      <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{market.data?.settings?.payment_instructions||"Payment instructions have not yet been configured. Please contact HomeStaff support before sending money."}</p>
      <label className="mt-4 block text-sm font-semibold">Payment transaction reference</label>
      <input className="mt-1 h-11 w-full rounded-lg border border-border bg-background px-3" value={reference} onChange={e=>setReference(e.target.value)} placeholder="Enter your EcoCash / transfer reference"/>
      <label className="mt-3 block text-sm font-semibold">Additional note (optional)</label>
      <textarea className="mt-1 min-h-20 w-full rounded-lg border border-border bg-background p-3" value={note} onChange={e=>setNote(e.target.value)} placeholder="Payment name or other details"/>
      <Button className="mt-4" disabled={busy||reference.trim().length<3} onClick={()=>void sendReference()}>Submit payment reference for verification</Button>
    </section>}
    <section className="mt-8">
      <h2 className="text-xl font-bold text-navy">Your payment history</h2>
      <div className="mt-3 divide-y divide-border rounded-xl border border-border">
        {(orders.data??[]).length===0?<p className="p-4 text-sm text-muted-foreground">You have no HomeStaff promotion orders yet.</p>:(orders.data??[]).map(o=><div key={o.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
          <div><p className="font-semibold text-navy">{o.product_name}</p><p className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()}</p>{o.admin_note&&<p className="mt-1 text-xs text-muted-foreground">{o.admin_note}</p>}</div>
          <div className="text-right"><p className="font-bold">${Number(o.amount).toFixed(2)} {o.currency}</p><span className="text-xs font-semibold capitalize text-muted-foreground">{o.payment_status}</span></div>
        </div>)}
      </div>
    </section>
    <p className="mt-5 text-xs text-muted-foreground">Submitting a reference does not activate a promotion. HomeStaff verifies the payment first. Never pay an account that has not been confirmed through official HomeStaff instructions.</p>
  </main>;
}
