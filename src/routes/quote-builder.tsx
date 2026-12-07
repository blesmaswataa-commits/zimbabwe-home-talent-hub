import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Printer, Trash2 } from "lucide-react";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/quote-builder")({
  head: () => meta("Free quotation builder | HomeStaff Zimbabwe", "Create a clear service quotation with itemised materials, labour and additional costs."),
  component: QuoteBuilderPage,
});

type LineItem = { id: number; description: string; quantity: string; unitPrice: string };
const money = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function QuoteBuilderPage() {
  const [business, setBusiness] = useState("");
  const [contact, setContact] = useState("");
  const [customer, setCustomer] = useState("");
  const [quoteNumber, setQuoteNumber] = useState("HS-" + new Date().toISOString().slice(0, 10).replaceAll("-", ""));
  const [validUntil, setValidUntil] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [description, setDescription] = useState("");
  const [items, setItems] = useState<LineItem[]>([{ id: 1, description: "", quantity: "1", unitPrice: "" }]);
  const [labour, setLabour] = useState("");
  const [transport, setTransport] = useState("");
  const [other, setOther] = useState("");
  const [notes, setNotes] = useState("");
  const [nextId, setNextId] = useState(2);

  const totals = useMemo(() => {
    const materials = items.reduce((sum, item) => {
      const quantity = Math.max(0, Number(item.quantity) || 0);
      const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
      return sum + quantity * unitPrice;
    }, 0);
    const labourCost = Math.max(0, Number(labour) || 0);
    const transportCost = Math.max(0, Number(transport) || 0);
    const otherCost = Math.max(0, Number(other) || 0);
    return { materials, labour: labourCost, transport: transportCost, other: otherCost, total: materials + labourCost + transportCost + otherCost };
  }, [items, labour, transport, other]);

  function updateItem(id: number, field: keyof Omit<LineItem, "id">, value: string) {
    setItems(current => current.map(item => item.id === id ? { ...item, [field]: value } : item));
  }

  return <main className="min-h-screen bg-background">
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 md:py-12">
      <Link to="/home-services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary print:hidden"><ArrowLeft className="size-4" />Back to Home Services</Link>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Free HomeStaff tool</p><h1 className="mt-2 text-3xl font-extrabold text-navy">Quotation builder</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Prepare a clear, itemised estimate for a customer. Calculations happen in your browser; nothing is submitted or charged.</p></div>
        <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white print:hidden"><Printer className="size-4" />Print / Save PDF</button>
      </div>

      <section className="mt-7 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-extrabold text-navy">Quotation details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy">Business / professional name<input value={business} onChange={e=>setBusiness(e.target.value)} placeholder="Your business name" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal" /></label>
          <label className="text-sm font-semibold text-navy">Contact details<input value={contact} onChange={e=>setContact(e.target.value)} placeholder="Phone or email" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal" /></label>
          <label className="text-sm font-semibold text-navy">Customer name<input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="Customer / client" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal" /></label>
          <label className="text-sm font-semibold text-navy">Quotation reference<input value={quoteNumber} onChange={e=>setQuoteNumber(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal" /></label>
          <label className="text-sm font-semibold text-navy">Valid until<input type="date" value={validUntil} onChange={e=>setValidUntil(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal" /></label>
          <label className="text-sm font-semibold text-navy">Currency<select value={currency} onChange={e=>setCurrency(e.target.value)} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"><option value="USD">USD ($)</option><option value="ZWG">ZWG</option><option value="ZAR">ZAR (R)</option><option value="Other">Other / agree with customer</option></select></label>
        </div>
        <label className="mt-4 block text-sm font-semibold text-navy">Work / project description<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3} placeholder="Describe the work included in this quotation" className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal" /></label>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-extrabold text-navy">Materials and other items</h2><p className="mt-1 text-xs text-muted-foreground">Enter quantities and unit prices. Each line total is calculated automatically.</p></div><button type="button" onClick={()=>{setItems(current=>[...current,{id:nextId,description:"",quantity:"1",unitPrice:""}]);setNextId(id=>id+1);}} className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm font-bold text-primary"><Plus className="size-4"/>Add item</button></div>
        <div className="mt-4 space-y-3">{items.map((item,index)=><div key={item.id} className="grid gap-2 rounded-xl bg-surface-muted p-3 sm:grid-cols-[minmax(0,1fr)_90px_130px_120px_36px] sm:items-end">
          <label className="text-xs font-bold text-muted-foreground">Item {index+1}<input value={item.description} onChange={e=>updateItem(item.id,"description",e.target.value)} placeholder="e.g. Cement, paint, fittings" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-2 text-sm font-normal text-navy"/></label>
          <label className="text-xs font-bold text-muted-foreground">Quantity<input type="number" min="0" step="0.01" value={item.quantity} onChange={e=>updateItem(item.id,"quantity",e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-2 text-sm font-normal text-navy"/></label>
          <label className="text-xs font-bold text-muted-foreground">Unit price<input type="number" min="0" step="0.01" value={item.unitPrice} onChange={e=>updateItem(item.id,"unitPrice",e.target.value)} placeholder="0.00" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-2 text-sm font-normal text-navy"/></label>
          <div className="text-xs font-bold text-muted-foreground">Line total<p className="mt-2 text-sm font-extrabold text-navy">{currency} {money(Math.max(0,Number(item.quantity)||0)*Math.max(0,Number(item.unitPrice)||0))}</p></div>
          <button type="button" aria-label="Remove item" disabled={items.length===1} onClick={()=>setItems(current=>current.filter(row=>row.id!==item.id))} className="grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-background disabled:opacity-30 print:hidden"><Trash2 className="size-4"/></button>
        </div>)}</div>
      </section>

      <section className="mt-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-extrabold text-navy">Additional costs</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-semibold text-navy">Labour<input type="number" min="0" step="0.01" value={labour} onChange={e=>setLabour(e.target.value)} placeholder="0.00" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Transport / delivery<input type="number" min="0" step="0.01" value={transport} onChange={e=>setTransport(e.target.value)} placeholder="0.00" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
          <label className="text-sm font-semibold text-navy">Other costs<input type="number" min="0" step="0.01" value={other} onChange={e=>setOther(e.target.value)} placeholder="0.00" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 font-normal"/></label>
        </div>
        <label className="mt-4 block text-sm font-semibold text-navy">Notes, exclusions and payment terms<textarea value={notes} onChange={e=>setNotes(e.target.value)} rows={3} placeholder="State what is excluded, deposit terms, expected start date, duration or warranty (if applicable)." className="mt-2 w-full rounded-xl border border-border bg-background p-3 font-normal"/></label>
      </section>

      <section className="mt-5 rounded-2xl border-2 border-primary/20 bg-card p-5 sm:p-7">
        <h2 className="text-lg font-extrabold text-navy">Quotation summary</h2>
        <dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-4"><dt className="text-muted-foreground">Materials / items</dt><dd className="font-semibold tabular-nums">{currency} {money(totals.materials)}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted-foreground">Labour</dt><dd className="font-semibold tabular-nums">{currency} {money(totals.labour)}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted-foreground">Transport</dt><dd className="font-semibold tabular-nums">{currency} {money(totals.transport)}</dd></div><div className="flex justify-between gap-4"><dt className="text-muted-foreground">Other costs</dt><dd className="font-semibold tabular-nums">{currency} {money(totals.other)}</dd></div><div className="border-t border-border pt-3"><div className="flex justify-between gap-4 text-lg"><dt className="font-extrabold text-navy">Total quotation</dt><dd className="font-extrabold tabular-nums text-primary">{currency} {money(totals.total)}</dd></div></div></dl>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">This is an estimate based only on the prices and quantities entered. Confirm measurements, specifications, taxes, availability and final terms with the customer before accepting work.</p>
      </section>

      <div className="mt-5 flex flex-wrap justify-end gap-3 print:hidden"><button type="button" onClick={()=>window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white"><Printer className="size-4"/>Print / Save as PDF</button></div>
      <p className="mt-5 text-center text-xs text-muted-foreground print:hidden">Your quotation details stay in this browser session. Save or print a copy before leaving this page.</p>
    </div>
    <style>{`@media print { body { background: white !important; } main { min-height: 0 !important; } section { break-inside: avoid; box-shadow: none !important; } button, a { display: none !important; } input, textarea, select { border-color: transparent !important; padding-left: 0 !important; } }`}</style>
  </main>;
}
