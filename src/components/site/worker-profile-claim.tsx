import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Field, inputClass, FormError, errorMessage } from "@/components/site/forms";
import { requestWorkerProfileClaim } from "@/lib/marketplace.functions";

export function WorkerProfileClaim({ workerId, workerName }: { workerId: string; workerName: string }) {
  const submit = useServerFn(requestWorkerProfileClaim);
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(null);
    try {
      await submit({ data: { workerId, contactPhone: phone.trim(), verificationNote: note.trim() } });
      setSent(true); setOpen(false);
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }
  if (sent) return <p role="status" className="rounded-xl border border-primary/30 bg-primary-soft p-4 text-sm text-navy">Your request to claim {workerName}'s profile has been submitted. HomeStaff will contact you to verify ownership before linking it to your account.</p>;
  return (
    <section className="mt-5 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="font-bold text-navy">Is this your worker profile?</h2><p className="mt-1 text-sm text-muted-foreground">Existing workers can request to link an older profile to their HomeStaff account.</p></div>
        <Button type="button" variant="outline" onClick={() => setOpen(v => !v)}>{open ? "Cancel" : "Claim this profile"}</Button>
      </div>
      {open && <form onSubmit={send} className="mt-4 space-y-4">
        <p className="text-sm text-muted-foreground">Submit your contact number and details that will help our team verify that you own this profile. Do not include passwords or sensitive identity numbers.</p>
        <Field label="Your contact phone number"><input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} className={inputClass} maxLength={30} /></Field>
        <Field label="How can we verify this is your profile?" hint="For example, explain when you registered and what contact details you used. Our team may call the number on the original registration.">
          <textarea required minLength={15} maxLength={1500} rows={4} value={note} onChange={e => setNote(e.target.value)} className={inputClass} />
        </Field>
        <FormError error={error} />
        <Button type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit claim request"}</Button>
      </form>}
    </section>
  );
}
