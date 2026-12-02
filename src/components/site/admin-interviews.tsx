import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { inputClass, FormError, errorMessage } from "./forms";
import { adminInterviewAction } from "@/lib/interviews.functions";
import { interviewTime } from "@/lib/interviews";
import type { getAdminData } from "@/lib/marketplace.functions";

type AdminData = Awaited<ReturnType<typeof getAdminData>>;
export function AdminInterviews({ data }: { data: AdminData }) {
  const [filter, setFilter] = useState("pending"),
    [search, setSearch] = useState(""),
    [error, setError] = useState<string | null>(null),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const action = useServerFn(adminInterviewAction),
    qc = useQueryClient();
  const name = (id: string) => data.workers.find((w) => w.id === id)?.name ?? "Worker";
  const rows = data.interviews.filter((i) => {
    const match =
      filter === "all" ||
      (filter === "reports"
        ? i.reported_at && !i.report_resolved_at
        : filter === "upcoming"
          ? i.status === "accepted" && !!i.starts_at && Date.parse(i.starts_at) > Date.now()
          : i.status === filter);
    return (
      match &&
      `${i.employer_name} ${name(i.worker_id)} ${i.contact}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  });
  async function run(id: string, command: "admin_cancel" | "admin_resolve", notes: string) {
    if (
      !window.confirm(
        command === "admin_cancel"
          ? "Cancel this interview and notify both participants?"
          : "Resolve this abuse report and preserve your notes in the history?",
      )
    )
      return;
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      await action({ data: { interview_id: id, action: command, notes } });
      await qc.invalidateQueries({ queryKey: ["admin-data"] });
      setNotice("Interview updated.");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2 className="text-xl font-bold text-navy">Interviews</h2>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          aria-label="Search interviews"
          placeholder="Search employer or worker"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputClass}
        />
        <select
          aria-label="Interview filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className={`${inputClass} sm:w-48`}
        >
          {[
            "pending",
            "accepted",
            "upcoming",
            "proposed",
            "declined",
            "completed",
            "cancelled",
            "reports",
            "all",
          ].map((s) => (
            <option key={s} value={s}>
              {s === "reports" ? "Unresolved abuse" : s}
            </option>
          ))}
        </select>
      </div>
      <FormError error={error} />
      {notice && (
        <p role="status" className="mt-3 font-semibold text-primary">
          {notice}
        </p>
      )}
      {rows.length === 0 && (
        <p className="py-10 text-center text-muted-foreground">No interviews in this view.</p>
      )}
      {rows.map((i) => (
        <article key={i.id} className="space-y-3 border-b border-border py-6">
          <div className="flex flex-wrap justify-between gap-3">
            <h3 className="font-bold text-navy">
              {i.employer_name} · {name(i.worker_id)}
            </h3>
            <span className="text-sm font-semibold capitalize text-primary">{i.status}</span>
          </div>
          <p className="text-sm text-muted-foreground">
            {i.interview_type} · {i.duration_minutes} min · {interviewTime(i.starts_at)} (Zimbabwe)
          </p>
          {i.contact && <p className="break-all text-sm">{i.contact}</p>}
          {i.message && (
            <p className="whitespace-pre-line break-words text-sm text-muted-foreground">
              {i.message}
            </p>
          )}
          {i.outcome && (
            <p className="text-sm font-semibold">Outcome: {i.outcome.replaceAll("_", " ")}</p>
          )}
          {i.reported_at && (
            <div className="border-l-2 border-destructive pl-3">
              <p className="text-sm font-semibold text-destructive">
                {i.report_resolved_at ? "Resolved report" : "Reported interview abuse"}
              </p>
              <p className="mt-2 whitespace-pre-line break-words text-sm">{i.report_reason}</p>
            </div>
          )}
          <form
            className="flex flex-col gap-3 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const submitter = (e.nativeEvent as SubmitEvent)
                .submitter as HTMLButtonElement | null;
              const command = submitter?.value;
              if (command === "admin_cancel" || command === "admin_resolve")
                void run(i.id, command, String(fd.get("notes")));
            }}
          >
            <input
              name="notes"
              aria-label={`Admin note for interview with ${i.employer_name}`}
              placeholder="Admin reason / investigation notes"
              required
              minLength={2}
              maxLength={1500}
              className={inputClass}
            />
            {["pending", "accepted", "proposed", "new", "contacted"].includes(i.status) && (
              <Button variant="outline" type="submit" value="admin_cancel" disabled={busy}>
                Cancel interview
              </Button>
            )}
            {i.reported_at && !i.report_resolved_at && (
              <Button type="submit" value="admin_resolve" disabled={busy}>
                Resolve report
              </Button>
            )}
          </form>
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold text-navy">History</summary>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              {data.interviewEvents
                .filter((e) => e.interview_id === i.id)
                .map((e) => (
                  <li key={e.id}>
                    {interviewTime(e.created_at)} · {e.actor_type} · {e.kind.replaceAll("_", " ")}
                    {e.note && <p className="mt-1 whitespace-pre-line break-words">{e.note}</p>}
                  </li>
                ))}
            </ul>
          </details>
        </article>
      ))}
    </>
  );
}
