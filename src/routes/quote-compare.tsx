import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Printer, AlertTriangle, Scale } from "lucide-react";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/quote-compare")({
  head: () => meta("Free quotation comparison | HomeStaff Zimbabwe", "Compare quotations, costs, deposits, timelines and warranty information."),
  component: QuoteComparePage,
});

type Quote = { id: number; provider: string; currency: string; materials: string; labour: string; transport: string; other: string; deposit: string; duration: string; warranty: string; scope: string; exclusions: string; paymentTerms: string };
const currencies = ["USD", "ZWG", "ZAR"];
const amount = (v: string) => Math.max(0, Number(v) || 0);
const money = (v: number, c: string) => c + " " + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const blankQuote = (id: number): Quote => ({ id, provider: "", currency: "USD", materials: "", labour: "", transport: "", other: "", deposit: "", duration: "", warranty: "", scope: "", exclusions: "", paymentTerms: "" });

function QuoteComparePage() {
  const [project, setProject] = useState("");
  const [quotes, setQuotes] = useState<Quote[]>([blankQuote(1), blankQuote(2)]);
  const [nextId, setNextId] = useState(3);
  function update(id: number, key: keyof Omit<Quote, "id">, value: string) {
    setQuotes(current => current.map(q => q.id === id ? { ...q, [key]: value } : q));
  }
  const analysed = useMemo(() => quotes.map(q => {
    const materials = amount(q.materials), labour = amount(q.labour), transport = amount(q.transport), other = amount(q.other);
    const total = materials + labour + transport + other;
    const deposit = amount(q.deposit);
    const depositPercent = total > 0 ? deposit / total * 100 : 0;
    const issues: string[] = [];
    if (!q.provider.trim()) issues.push("Provider name is missing.");
    if (!q.scope.trim()) issues.push("Work scope or specifications are missing.");
    if (!q.materials.trim()) issues.push("Materials cost is not itemised.");
    if (!q.labour.trim()) issues.push("Labour cost is not stated.");
    if (!q.duration.trim()) issues.push("Completion timeline is missing.");
    if (!q.paymentTerms.trim()) issues.push("Payment terms are unclear.");
    if (!q.warranty.trim()) issues.push("Warranty or workmanship guarantee is not stated.");
    if (!q.exclusions.trim()) issues.push("Ask what is excluded from the quotation.");
    if (depositPercent > 50) issues.push("Deposit is above 50%; agree safeguards before paying.");
    if (deposit > total && total > 0) issues.push("Deposit exceeds the total; check the figures.");
    return { ...q, materials, labour, transport, other, total, deposit, depositPercent, issues };
  }), [quotes]);
  const priced = analysed.filter(q => q.total > 0);
  const currenciesMatch = new Set(priced.map(q => q.currency)).size <= 1;
  const cheapest = currenciesMatch && priced.length ? Math.min(...priced.map(q => q.total)) : null;

  return <main className="min-h-screen bg-background">
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12">
      <Link to="/home-services" className="inline-flex items-center gap-2 text-sm font-semibold text-primary print:hidden"><ArrowLeft className="size-4"/>Back to Home Services</Link>
      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Free HomeStaff tool</p><h1 className="mt-2 text-3xl font-extrabold text-navy">Compare quotations</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Compare up to five offers, check cost breakdowns and spot missing terms. Your entries stay in this browser session.</p></div>
        <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-white print:hidden"><Printer className="size-4"/>Print / Save PDF</button>
      </div>
      <label className="mt-6 block max-w-xl text-sm font-semibold text-navy">Project / work being quoted<input value={project} onChange={e=>setProject(e.target.value)} placeholder="e.g. Build a boundary wall" className="mt-2 h-11 w-full rounded-xl border border-border bg-card px-3 font-normal"/></label>
      <div className="mt-6 space-y-5">
        {quotes.map((q,index) => {
          const result = analysed.find((item) => item.id === q.id);
          if (!result) return null;
          return <section key={q.id} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-extrabold text-navy">Quotation {index+1}</h2><button type="button" disabled={quotes.length<=2} onClick={()=>setQuotes(current=>current.filter(x=>x.id!==q.id))} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-surface-muted disabled:opacity-30 print:hidden"><Trash2 className="size-4"/>Remove</button></div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-xs font-bold text-muted-foreground">Provider / business name<input value={q.provider} onChange={e=>update(q.id,"provider",e.target.value)} placeholder="Builder or company name" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Currency<select value={q.currency} onChange={e=>update(q.id,"currency",e.target.value)} className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy">{currencies.map(c=><option key={c}>{c}</option>)}</select></label>
              <label className="text-xs font-bold text-muted-foreground">Materials / supplies cost<input type="number" min="0" step="0.01" value={q.materials} onChange={e=>update(q.id,"materials",e.target.value)} placeholder="0.00" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Labour cost<input type="number" min="0" step="0.01" value={q.labour} onChange={e=>update(q.id,"labour",e.target.value)} placeholder="0.00" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Transport / delivery<input type="number" min="0" step="0.01" value={q.transport} onChange={e=>update(q.id,"transport",e.target.value)} placeholder="0.00" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Other costs<input type="number" min="0" step="0.01" value={q.other} onChange={e=>update(q.id,"other",e.target.value)} placeholder="0.00" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Requested deposit<input type="number" min="0" step="0.01" value={q.deposit} onChange={e=>update(q.id,"deposit",e.target.value)} placeholder="0.00" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Estimated duration<input value={q.duration} onChange={e=>update(q.id,"duration",e.target.value)} placeholder="e.g. 3 weeks" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Warranty / guarantee<input value={q.warranty} onChange={e=>update(q.id,"warranty",e.target.value)} placeholder="e.g. 6 months" className="mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm font-normal text-navy"/></label>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold text-muted-foreground">Work included / specifications<textarea rows={2} value={q.scope} onChange={e=>update(q.id,"scope",e.target.value)} placeholder="Exact work, materials, brands, sizes and quantities included." className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground">Exclusions / items not included<textarea rows={2} value={q.exclusions} onChange={e=>update(q.id,"exclusions",e.target.value)} placeholder="What must you buy or pay for separately?" className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm font-normal text-navy"/></label>
              <label className="text-xs font-bold text-muted-foreground sm:col-span-2">Payment terms<textarea rows={2} value={q.paymentTerms} onChange={e=>update(q.id,"paymentTerms",e.target.value)} placeholder="Deposit, stage payments, milestones and final balance." className="mt-1 w-full rounded-lg border border-border bg-background p-3 text-sm font-normal text-navy"/></label>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-muted p-4"><div><p className="text-xs font-bold text-muted-foreground">Calculated total</p><p className="mt-1 text-xl font-extrabold text-navy tabular-nums">{money(result.total,q.currency)}</p><p className="mt-1 text-xs text-muted-foreground">Deposit: {money(result.deposit,q.currency)}{result.total>0?" ("+result.depositPercent.toFixed(1)+"%)":""}</p></div><div className="text-sm font-semibold text-amber-700"><AlertTriangle className="mr-1 inline size-4"/>{result.issues.length} check(s) to review</div></div>
            {result.issues.length>0&&<ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-5 text-muted-foreground">{result.issues.map(issue=><li key={issue}>{issue}</li>)}</ul>}
          </section>;
        })}
      </div>
      <button type="button" disabled={quotes.length>=5} onClick={()=>{setQuotes(current=>[...current,blankQuote(nextId)]);setNextId(id=>id+1);}} className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-primary disabled:opacity-40 print:hidden"><Plus className="size-4"/>Add quotation ({quotes.length}/5)</button>
      <section className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center gap-2"><Scale className="size-5 text-primary"/><h2 className="text-lg font-extrabold text-navy">Comparison summary</h2></div>
        {!currenciesMatch&&<p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Different currencies are being used. Do not compare totals directly; convert them using an agreed exchange rate and date first.</p>}
        {currenciesMatch&&cheapest!==null&&<p className="mt-3 text-sm leading-6 text-muted-foreground">The lowest entered total is <strong className="text-navy">{money(cheapest,priced[0]?.currency ?? "USD")}</strong>. This is a price comparison only, not a recommendation. Confirm that scope, specifications and exclusions are equivalent.</p>}
        {priced.length===0&&<p className="mt-3 text-sm text-muted-foreground">Enter costs for at least one quotation to see a comparison.</p>}
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b border-border text-xs text-muted-foreground"><th className="py-2 pr-3">Provider</th><th className="py-2 pr-3">Materials</th><th className="py-2 pr-3">Labour</th><th className="py-2 pr-3">Transport</th><th className="py-2 pr-3">Total</th><th className="py-2">Checks</th></tr></thead><tbody>{analysed.map(q=><tr key={q.id} className="border-b border-border/70"><td className="py-3 pr-3 font-semibold text-navy">{q.provider||"Unnamed provider"}</td><td className="py-3 pr-3">{money(q.materials,q.currency)}</td><td className="py-3 pr-3">{money(q.labour,q.currency)}</td><td className="py-3 pr-3">{money(q.transport,q.currency)}</td><td className="py-3 pr-3 font-bold">{money(q.total,q.currency)}</td><td className="py-3">{q.issues.length===0?"No missing details flagged":q.issues.length+" to check"}</td></tr>)}</tbody></table></div>
        <p className="mt-4 text-xs leading-5 text-muted-foreground">This tool checks only the information entered. It does not verify supplier prices, licences, identity, workmanship or a provider's financial reliability. Check references, credentials and written milestones before paying.</p>
      </section>
      <div className="mt-5 flex justify-end print:hidden"><button type="button" onClick={()=>window.print()} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-white"><Printer className="size-4"/>Print / Save comparison</button></div>
    </div>
    <style>{`@media print { body { background: white !important; } main { min-height: 0 !important; } section { break-inside: avoid; box-shadow: none !important; } button, a { display: none !important; } input, textarea, select { border-color: transparent !important; padding-left: 0 !important; } }`}</style>
  </main>;
}
