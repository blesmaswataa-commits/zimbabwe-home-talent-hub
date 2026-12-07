import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Field, inputClass, FormError, errorMessage } from "@/components/site/forms";
import { getWorkerProfileClaims, reviewWorkerProfileClaim } from "@/lib/marketplace.functions";

export function AdminWorkerClaims() {
  const qc = useQueryClient();
  const load = useServerFn(getWorkerProfileClaims);
  const review = useServerFn(reviewWorkerProfileClaim);
  const { data = [], isLoading, error } = useQuery({ queryKey: ["admin-worker-claims"], queryFn: () => load(), refetchOnMount: "always" });
  const [notes, setNotes] = useState<Record<string,string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState<string | null>(null);
  async function decide(id: string, decision: "approved" | "rejected") {
    setBusy(id); setActionError(null); setMessage("");
    try {
      await review({ data: { claimId: id, decision, adminNote: notes[id] ?? "" } });
      await qc.invalidateQueries({ queryKey: ["admin-worker-claims"] });
      await qc.invalidateQueries({ queryKey: ["admin-data"] });
      setMessage(decision === "approved" ? "Profile ownership verified and account linked." : "Claim request rejected.");
    } catch (e) { setActionError(errorMessage(e)); }
    finally { setBusy(null); }
  }
  if (isLoading) return <p className="py-8 text-sm text-muted-foreground">Loading profile claim requests…</p>;
  return <section className="space-y-4">
    <div><h2 className="text-xl font-bold text-navy">Worker profile claim requests</h2><p className="mt-1 text-sm text-muted-foreground">Verify ownership independently before approving. Approval links the existing worker record to the claimant's account without changing the profile data.</p></div>
    {error && <p role="alert" className="text-sm text-destructive">Could not load claim requests.</p>}
    <FormError error={actionError} />
    {message && <p role="status" className="text-sm font-semibold text-primary">{message}</p>}
    {!data.length ? <p className="rounded-xl border border-border p-5 text-sm text-muted-foreground">There are no pending profile claim requests.</p> : data.map((claim: any) => <article key={claim.id} className="rounded-xl border border-border p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold text-navy">{claim.worker?.name ?? "Worker profile"}</h3><p className="mt-1 text-sm text-muted-foreground">{claim.worker?.phone ?? "No original phone"} · {claim.worker?.suburb ? claim.worker.suburb + ", " : ""}{claim.worker?.city ?? ""}</p><p className="mt-1 text-xs text-muted-foreground">Submitted {new Date(claim.created_at).toLocaleString("en-GB")}</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">Pending verification</span></div>
      <div className="mt-4 rounded-lg bg-surface-muted p-3 text-sm"><p><strong>Claimant contact:</strong> {claim.contact_phone}</p><p className="mt-2 whitespace-pre-line"><strong>Verification details:</strong> {claim.verification_note}</p></div>
      <Field label="Admin verification note"><textarea rows={2} maxLength={1500} value={notes[claim.id] ?? ""} onChange={e => setNotes(v => ({...v,[claim.id]:e.target.value}))} className={inputClass} placeholder="Record how ownership was verified (recommended)." /></Field>
      <div className="mt-4 flex flex-wrap gap-2"><Button disabled={busy !== null} onClick={() => void decide(claim.id,"approved")}>{busy === claim.id ? "Saving…" : "Verify & link profile"}</Button><Button variant="outline" disabled={busy !== null} onClick={() => void decide(claim.id,"rejected")}>Reject claim</Button></div>
    </article>)}
  </section>;
}
