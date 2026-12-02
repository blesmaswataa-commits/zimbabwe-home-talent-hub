import { useEffect, useState, type FormEvent } from "react";
import { CalendarClock, Check, Flag, Phone, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, inputClass, FormError, errorMessage } from "./forms";
import { InterviewSchedule } from "./interview-schedule";
import {
  canAccept,
  canReschedule,
  interviewTime,
  zimbabweStart,
  type InterviewView,
  type Participant,
  type InterviewAction,
} from "@/lib/interviews";

type Event = {
  id: string;
  interview_id: string;
  actor_type: string;
  kind: string;
  note: string;
  created_at: string;
};
type Notification = {
  id: string;
  interview_id: string;
  kind: string;
  message: string;
  created_at: string;
};
export function InterviewList({
  interviews,
  notifications,
  events,
  participant,
  act,
}: {
  interviews: InterviewView[];
  notifications: Notification[];
  events: Event[];
  participant: Participant;
  act: (action: InterviewAction) => Promise<unknown>;
}) {
  return (
    <div className="space-y-8">
      {notifications.length > 0 && (
        <section aria-label="Interview notifications" className="border-b border-border pb-5">
          <h2 className="text-lg font-bold text-navy">Notifications</h2>
          <ul className="mt-3 space-y-2">
            {notifications.slice(0, 8).map((n) => (
              <li key={n.id} className="text-sm text-muted-foreground">
                <span className="font-semibold text-navy">{n.message}</span>
                <span className="ml-2 text-xs">{interviewTime(n.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {interviews.length === 0 ? (
        <p className="py-8 text-muted-foreground">No interview requests yet.</p>
      ) : (
        interviews.map((i) => (
          <InterviewItem
            key={i.id}
            interview={i}
            events={events.filter((e) => e.interview_id === i.id)}
            participant={participant}
            act={act}
          />
        ))
      )}
    </div>
  );
}
function InterviewItem({
  interview: i,
  events,
  participant,
  act,
}: {
  interview: InterviewView;
  events: Event[];
  participant: Participant;
  act: (action: InterviewAction) => Promise<unknown>;
}) {
  const [panel, setPanel] = useState<"propose" | "outcome" | "report" | null>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null),
    [notice, setNotice] = useState("");
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(t);
  }, []);
  async function run(action: InterviewAction) {
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      await act(action);
      setNotice("Interview updated.");
      setPanel(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      if (panel === "propose")
        await run({
          action: "propose",
          interview_id: i.id,
          starts_at: zimbabweStart(String(fd.get("date")), String(fd.get("time"))),
          duration_minutes: Number(fd.get("duration_minutes")) as 15 | 30 | 60,
        });
      if (panel === "outcome")
        await run({
          action: "outcome",
          interview_id: i.id,
          outcome: String(fd.get("outcome")) as "hired" | "not_hired" | "no_show",
          notes: String(fd.get("notes") ?? ""),
        });
      if (panel === "report")
        await run({ action: "report", interview_id: i.id, reason: String(fd.get("reason")) });
    } catch (e) {
      setError(errorMessage(e));
    }
  }
  const canRespond = canAccept(i, participant);
  const ended = !!i.starts_at && now >= Date.parse(i.starts_at) + i.duration_minutes * 60_000;
  return (
    <article className="rounded-lg border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="break-words text-xl font-bold text-navy">
            {participant === "employer" ? i.worker_name : i.employer_name}
          </h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            {i.interview_type === "audio" ? (
              <Phone className="size-4" />
            ) : (
              <Video className="size-4" />
            )}
            {i.interview_type === "audio" ? "Audio interview" : "Video interview"} ·{" "}
            {i.duration_minutes} min
          </p>
          <p className="mt-2 text-sm font-semibold text-navy">
            {interviewTime(i.starts_at)} (Zimbabwe)
          </p>
        </div>
        <span className="text-sm font-bold capitalize text-primary">
          {i.status === "accepted" && ended ? "Accepted · ended" : i.status}
        </span>
      </div>
      {i.message && (
        <p className="mt-4 whitespace-pre-line break-words text-sm text-muted-foreground">
          {i.message}
        </p>
      )}
      {i.outcome && (
        <p className="mt-3 text-sm font-semibold text-navy">
          Outcome: {i.outcome.replaceAll("_", " ")}
        </p>
      )}
      {participant === "employer" && i.outcome_notes && (
        <p className="mt-2 whitespace-pre-line break-words text-sm text-muted-foreground">
          Private notes: {i.outcome_notes}
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        {canRespond && (
          <>
            <Button
              disabled={busy}
              onClick={() => void run({ action: "accept", interview_id: i.id })}
            >
              <Check />
              Accept
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => {
                if (window.confirm("Decline this interview invitation?"))
                  void run({ action: "decline", interview_id: i.id });
              }}
            >
              <X />
              Decline
            </Button>
          </>
        )}
        {canReschedule(i, now) && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => setPanel(panel === "propose" ? null : "propose")}
          >
            <CalendarClock />
            Propose new time
          </Button>
        )}
        {["pending", "proposed", "accepted"].includes(i.status) && !ended && (
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              if (window.confirm("Cancel this interview for both participants?"))
                void run({ action: "cancel", interview_id: i.id });
            }}
          >
            Cancel interview
          </Button>
        )}
        {participant === "employer" && ["accepted", "completed"].includes(i.status) && ended && (
          <Button variant="outline" disabled={busy} onClick={() => setPanel("outcome")}>
            Record outcome
          </Button>
        )}
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => setPanel(panel === "report" ? null : "report")}
        >
          <Flag />
          Report abuse
        </Button>
      </div>
      {panel && (
        <form onSubmit={submit} className="mt-5 space-y-4 border-t border-border pt-5">
          {panel === "propose" && <InterviewSchedule duration={i.duration_minutes} />}
          {panel === "outcome" && (
            <>
              <Field label="Recruitment outcome">
                <select name="outcome" className={inputClass}>
                  <option value="hired">Hired</option>
                  <option value="not_hired">Not hired</option>
                  <option value="no_show">Did not attend</option>
                </select>
              </Field>
              <Field label="Private employer notes (optional)">
                <textarea name="notes" maxLength={1500} className={inputClass} />
              </Field>
            </>
          )}
          {panel === "report" && (
            <Field label="What happened?">
              <textarea
                name="reason"
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                className={inputClass}
              />
            </Field>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              {busy
                ? "Saving…"
                : panel === "propose"
                  ? "Send proposed time"
                  : panel === "report"
                    ? "Submit report"
                    : "Save outcome"}
            </Button>
            <Button variant="ghost" type="button" onClick={() => setPanel(null)}>
              Close
            </Button>
          </div>
        </form>
      )}
      <FormError error={error} />
      {notice && (
        <p role="status" className="mt-3 text-sm font-semibold text-primary">
          {notice}
        </p>
      )}
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer font-semibold text-navy">Interview history</summary>
        <ul className="mt-3 space-y-2 text-muted-foreground">
          {events.map((e) => (
            <li key={e.id}>
              {interviewTime(e.created_at)} · {e.actor_type} · {e.kind.replaceAll("_", " ")}
              {e.note && <p className="mt-1 whitespace-pre-line break-words">{e.note}</p>}
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}
