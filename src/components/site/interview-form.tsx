import { useEffect, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requestInterview } from "@/lib/marketplace.functions";
import { requestSchema, zimbabweStart } from "@/lib/interviews";
import { supabase } from "@/integrations/supabase/client";
import { InterviewSchedule } from "./interview-schedule";
import { Field, inputClass, Honeypot, FormError, errorMessage } from "./forms";
export function InterviewForm({ workerId }: { workerId: string }) {
  const submit = useServerFn(requestInterview);
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false),
    [sent, setSent] = useState(false),
    [error, setError] = useState<string | null>(null),
    [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then((r) => {
      if (active) setSignedIn(!!r.data.user);
    });
    return () => {
      active = false;
    };
  }, []);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData(e.currentTarget);
      const data = requestSchema.parse({
        ...Object.fromEntries(fd),
        worker_id: workerId,
        starts_at: zimbabweStart(String(fd.get("date")), String(fd.get("time"))),
      });
      await submit({ data });
      await qc.invalidateQueries({ queryKey: ["employer-interviews"] });
      setSent(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (signedIn === null) return <p role="status">Checking sign-in…</p>;
  if (!signedIn)
    return (
      <Button asChild>
        <Link to="/auth" search={{ next: "interviews" }}>
          Sign in to request an interview
        </Link>
      </Button>
    );
  if (sent)
    return (
      <div role="status" className="space-y-3 text-navy">
        <p>Request sent. Your interview is not confirmed until the worker accepts.</p>
        <Button asChild variant="outline">
          <Link to="/interviews">View my interviews</Link>
        </Button>
      </div>
    );
  return (
    <form onSubmit={send} className="space-y-4">
      <Honeypot />
      <Field label="Your name">
        <input name="employer_name" required minLength={2} maxLength={100} className={inputClass} />
      </Field>
      <Field label="Interview type">
        <select name="interview_type" className={inputClass}>
          <option value="video">Video</option>
          <option value="audio">Audio</option>
        </select>
      </Field>
      <InterviewSchedule />
      <Field label="Job details (optional)">
        <textarea name="message" maxLength={2000} rows={3} className={inputClass} />
      </Field>
      <FormError error={error} />
      <Button type="submit" disabled={busy} className="h-11">
        <CalendarCheck />
        {busy ? "Sending…" : "Send interview request"}
      </Button>
    </form>
  );
}
