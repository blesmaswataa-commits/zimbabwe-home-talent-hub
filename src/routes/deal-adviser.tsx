import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, ShieldAlert, CheckCircle2, AlertTriangle, Printer } from "lucide-react";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/deal-adviser")({
  head: () => meta("Free deal checker | HomeStaff Zimbabwe", "Review a purchase or service deal for missing terms, payment risks and unanswered questions."),
  component: DealAdviserPage,
});

function DealAdviserPage() {
  const [dealType, setDealType] = useState("Home improvement / building work");
  const [description, setDescription] = useState("");
  const [seller, setSeller] = useState("");
  const [price, setPrice] = useState("");
  const [deposit, setDeposit] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [writtenAgreement, setWrittenAgreement] = useState("no");
  const [scope, setScope] = useState("");
  const [timeline, setTimeline] = useState("");
  const [warranty, setWarranty] = useState("");
  const [paymentPlan, setPaymentPlan] = useState("");
  const [proof, setProof] = useState("not checked");
  const [references, setReferences] = useState("not checked");
  const [delivery, setDelivery] = useState("");
  const [extraCosts, setExtraCosts] = useState("");
  const [notes, setNotes] = useState("");

  const review = useMemo(() => {
    const total = Math.max(0, Number(price) || 0);
    const upfront = Math.max(0, Number(deposit) || 0);
    const pct = total > 0 ? upfront / total * 100 : 0;
    const risks: string[] = [];
    const questions: string[] = [];
    if (!seller.trim()) risks.push("The seller or service provider is not identified by name.");
    if (!description.trim()) questions.push("Get a written description of exactly what is being bought or done.");
    if (!scope.trim()) risks.push("The scope, quantities, specifications or condition are not recorded.");
    if (!price.trim() || total <= 0) risks.push("The full price is missing or invalid.");
    if (pct > 50) risks.push("The requested upfront payment is above 50% of the stated price. This is a caution flag, not proof of fraud.");
    if (total > 0 && upfront > total) risks.push("The upfront payment is greater than the stated total. Recheck the figures.");
    if (!paymentPlan.trim()) questions.push("Agree when each payment is due and what milestone it depends on.");
    if (writtenAgreement !== "yes") risks.push("There is no confirmed written agreement.");
    if (!timeline.trim()) questions.push("Record the delivery date, start date or completion deadline.");
    if (!warranty.trim()) questions.push("Ask what warranty, return right or workmanship guarantee applies.");
    if (proof !== "yes") questions.push("Check relevant identity, business details, ownership or authority to sell before paying.");
    if (references !== "yes") questions.push("Check independent references or previous completed work.");
    if (!delivery.trim()) questions.push("Confirm who handles delivery, collection, transport and risk of damage.");
    if (!extraCosts.trim()) questions.push("Ask whether taxes, transport, installation, permits or other charges are additional.");
    if (pct > 0 && pct <= 50) questions.push("Use a traceable payment method and get a receipt for every payment.");
    return { total, upfront, pct, risks, questions };
  }, [seller, description, scope, price, deposit, paymentPlan, writtenAgreement, timeline, warranty, proof, references, delivery, extraCosts]);

  return <main className="min-h-screen bg-background">
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 md:py-12">
      <Link to="/home-services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary print:hidden"><ArrowLeft className="size-4"/>Back to Home Services</Link>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Free HomeStaff tool</p><h1 className="mt-2 text-3xl font-extrabold text-navy">Deal adviser</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Review a proposed purchase or service deal before committing money. This guided checker uses your answers and simple rules; it is not an AI verification service.</p></div>
        <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white print:hidden"><Printer className="size-4"/>Print / Save PDF</button>
      </div>

      <section className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-extrabold text-navy">Deal details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy">Type of deal<select value={dealType} onChange={e=>setDealType(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"><option>Home improvement / building work</option><option>Buying goods or materials</option><option>Vehicle purchase or sale</option><option>Property rental or purchase</option><option>Professional service</option><option>Other</option></select></label>
          <label className="text-sm font-semibold text-navy">Seller / provider<input value={seller} onChange={e=>setSeller(e.target.value)} placeholder="Name or business" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Agreed / advertised price<input type="number" min="0" value={price} onChange={e=>setPrice(e.target.value)} placeholder="0.00" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Currency<select value={currency} onChange={e=>setCurrency(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"><option>USD</option><option>ZWG</option><option>ZAR</option><option>Other</option></select></label>
          <label className="text-sm font-semibold text-navy">Deposit / upfront payment<input type="number" min="0" value={deposit} onChange={e=>setDeposit(e.target.value)} placeholder="0.00" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Written agreement?<select value={writtenAgreement} onChange={e=>setWrittenAgreement(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"><option value="no">No / not yet</option><option value="yes">Yes</option></select></label>
        </div>
        <label className="mt-4 block text-sm font-semibold text-navy">What is being bought or agreed?<textarea rows={3} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the item, property, service or project." className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-extrabold text-navy">Terms and checks</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy">Scope, quantity, specifications or condition<textarea rows={3} value={scope} onChange={e=>setScope(e.target.value)} placeholder="What exactly is included? For goods, note condition and specifications." className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Payment plan / milestones<textarea rows={3} value={paymentPlan} onChange={e=>setPaymentPlan(e.target.value)} placeholder="Deposit, staged payments, balance and payment dates." className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Delivery, handover or completion<textarea rows={2} value={delivery} onChange={e=>setDelivery(e.target.value)} placeholder="Who delivers? When and where? Who checks completion?" className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Extra costs<textarea rows={2} value={extraCosts} onChange={e=>setExtraCosts(e.target.value)} placeholder="Transport, installation, taxes, permits or other charges." className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Timeline / deadline<input value={timeline} onChange={e=>setTimeline(e.target.value)} placeholder="e.g. Delivery by 20 January" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Warranty / returns / guarantee<input value={warranty} onChange={e=>setWarranty(e.target.value)} placeholder="State terms or write 'none'" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Have you checked identity, ownership or authority?<select value={proof} onChange={e=>setProof(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"><option value="not checked">Not checked</option><option value="yes">Yes, checked</option><option value="no">No / unable to confirm</option></select></label>
          <label className="text-sm font-semibold text-navy">Have you checked references / previous work?<select value={references} onChange={e=>setReferences(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"><option value="not checked">Not checked</option><option value="yes">Yes, checked independently</option><option value="no">No / unable to confirm</option></select></label>
        </div>
        <label className="mt-4 block text-sm font-semibold text-navy">Other notes<textarea rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Any promises, concerns or special conditions." className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
      </section>

      <section className="mt-5 rounded-2xl border-2 border-primary/20 bg-card p-5 sm:p-7">
        <div className="flex items-center gap-2"><ShieldAlert className="size-5 text-primary"/><h2 className="text-lg font-extrabold text-navy">Deal review</h2></div>
        <div className="mt-4 rounded-xl bg-surface-muted p-4"><p className="text-xs font-bold text-muted-foreground">Upfront payment</p><p className="mt-1 text-xl font-extrabold text-navy">{currency} {review.upfront.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})} {review.total>0?"("+review.pct.toFixed(1)+"% of stated price)":""}</p></div>
        {review.risks.length===0?<div className="mt-4 flex gap-2 text-sm font-semibold text-emerald-700"><CheckCircle2 className="size-5 shrink-0"/>No major missing-term flags were triggered by the answers entered. This does not mean the deal is safe or verified.</div>:<div className="mt-4"><h3 className="flex items-center gap-2 font-bold text-amber-800"><AlertTriangle className="size-4"/>Risks to resolve</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">{review.risks.map(x=><li key={x}>{x}</li>)}</ul></div>}
        {review.questions.length>0&&<div className="mt-5"><h3 className="font-bold text-navy">Questions to ask before agreeing</h3><ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">{review.questions.map(x=><li key={x}>{x}</li>)}</ul></div>}
        <p className="mt-5 text-xs leading-5 text-muted-foreground">This is a checklist, not legal, financial or professional advice. The 50% deposit flag is a cautious prompt, not a universal rule. It does not check market prices, documents, identities, ownership, licences or private messages. Do not pay until you have independently checked the other party and agreed clear written terms.</p>
      </section>
      <div className="mt-5 flex justify-end print:hidden"><button type="button" onClick={()=>window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white"><Printer className="size-4"/>Print / Save review</button></div>
    </div>
    <style>{`@media print { body { background: white !important; } main { min-height: 0 !important; } section { break-inside: avoid; box-shadow: none !important; } button, a { display: none !important; } input, textarea, select { border-color: transparent !important; padding-left: 0 !important; } }`}</style>
  </main>;
}
