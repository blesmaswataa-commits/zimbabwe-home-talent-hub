import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, RefreshCw, ShieldCheck, AlertTriangle, CheckCircle2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runHomeStaffOperations } from "@/lib/home-staff-operations.functions";

type Result = Awaited<ReturnType<typeof runHomeStaffOperations>>;

export function HomeStaffOperationsManager() {
  const run = useServerFn(runHomeStaffOperations);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function inspect() {
    setBusy(true);
    setError("");
    try { setResult(await run()); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Operations review failed."); }
    finally { setBusy(false); }
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-primary/10 p-2 text-primary"><Bot className="size-6" /></div>
          <div>
            <h2 className="text-lg font-bold text-navy">HomeStaff AI Operations Manager</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Rule-based checks across worker registrations, profile claims, vacancies and service listings. It records findings and recommends the next step.</p>
          </div>
        </div>
        <Button onClick={() => void inspect()} disabled={busy}>
          <RefreshCw className={busy ? "size-4 animate-spin" : "size-4"} />
          {busy ? "Reviewing…" : result ? "Run review again" : "Run operations review"}
        </Button>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-4">
        {[
          ["Worker registrations", result?.counts.workers],
          ["Profile claims", result?.counts.claims],
          ["Vacancies", result?.counts.vacancies],
          ["Service listings", result?.counts.serviceListings],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 text-xl font-bold text-navy">{value ?? "—"}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl bg-muted/50 p-3">
        <p className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="size-4 text-primary" /> Permission boundaries</p>
        <ul className="mt-2 grid gap-1 text-xs text-muted-foreground sm:grid-cols-3">
          <li>• Routine checks and queue summaries: automatic</li>
          <li>• Incomplete or suspicious records: flagged for review</li>
          <li>• Approvals, claims, payments and suspensions: admin confirmation</li>
        </ul>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
      {result && (
        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold">{result.findings.length} review finding(s)</p>
            <p className="text-xs text-muted-foreground">Checked {new Date(result.checkedAt).toLocaleString()}</p>
          </div>
          {result.findings.length === 0 ? (
            <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground">No pending records were found in the queues checked.</div>
          ) : result.findings.map((finding) => (
            <article key={finding.entityType + finding.entityId} className="rounded-xl border border-border p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{finding.entityType.replace("_", " ")}</p>
                  <h3 className="mt-1 font-semibold text-navy">{finding.title}</h3>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs font-semibold">
                  {finding.severity === "high" ? <AlertTriangle className="size-3" /> : finding.severity === "review" ? <Clock3 className="size-3" /> : <CheckCircle2 className="size-3" />}
                  {finding.severity}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold">{finding.recommendation}</p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {finding.reasons.map((reason, index) => <li key={index}>{reason}</li>)}
              </ul>
              <p className="mt-2 text-[11px] text-muted-foreground">Record ID: {finding.entityId}</p>
            </article>
          ))}
          <p className="rounded-lg border border-border p-3 text-xs text-muted-foreground">{result.authority} Run ID: {result.runId}</p>
        </div>
      )}

      <div className="mt-4 border-t border-border pt-3">
        <p className="text-xs font-semibold text-muted-foreground">RECENT AUDIT ACTIVITY</p>
        {!result ? <p className="mt-2 text-xs text-muted-foreground">Run a review to create an auditable report.</p> : result.history.length === 0 ? <p className="mt-2 text-xs text-muted-foreground">No previous activity recorded.</p> : (
          <div className="mt-2 space-y-2">
            {result.history.map((item) => (
              <div key={item.id} className="flex flex-wrap justify-between gap-2 text-xs">
                <span className="capitalize">{item.entity_type.replace("_", " ")} · {item.recommendation}</span>
                <span className="text-muted-foreground">{new Date(item.created_at).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
