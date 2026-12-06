import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Activity, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runHomeStaffSiteCheck, getHomeStaffCloudflareIssues } from "@/lib/home-staff-ai.functions";

type Report = Awaited<ReturnType<typeof runHomeStaffSiteCheck>>;\ntype CloudflareReport = Awaited<ReturnType<typeof getHomeStaffCloudflareIssues>>;

export function HomeStaffSiteDoctor() {
  const runCheck = useServerFn(runHomeStaffSiteCheck);
  const [report, setReport] = useState<Report | null>(null);\n  const getCloudflareIssues = useServerFn(getHomeStaffCloudflareIssues);\n  const [cloudflareReport, setCloudflareReport] = useState<CloudflareReport | null>(null);\n  const [cloudflareError, setCloudflareError] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function checkSite() {
    setBusy(true);
    setError("");
    try {
      setReport(await runCheck());\n      try {\n        setCloudflareReport(await getCloudflareIssues());\n        setCloudflareError("");\n      } catch (cause) {\n        setCloudflareReport(null);\n        setCloudflareError(cause instanceof Error ? cause.message : "Cloudflare monitoring check failed.");\n      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to complete the site health check.");
    } finally {
      setBusy(false);
    }
  }

  const failures = report?.checks.filter((check) => check.status === "error").length ?? 0;

  return (
    <section className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="size-5 text-primary" />
          <div>
            <h2 className="font-bold text-navy">HomeStaff Site Doctor</h2>
            <p className="text-xs text-muted-foreground">Admin-only application and database diagnostics</p>
          </div>
        </div>
        <Button onClick={() => void checkSite()} disabled={busy} size="sm">
          <RefreshCw className={busy ? "size-4 animate-spin" : "size-4"} />
          {busy ? "Checking…" : report ? "Run check again" : "Run health check"}
        </Button>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}

      {report && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            {failures === 0
              ? <CheckCircle2 className="size-4 text-green-600" />
              : <AlertTriangle className="size-4 text-amber-600" />}
            {failures === 0 ? "All checked services responded" : failures + " check(s) need investigation"}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {report.checks.map((check) => (
              <div key={check.name} className="flex items-start gap-2 rounded-lg border border-border p-3">
                {check.status === "healthy"
                  ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-green-600" />
                  : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />}
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{check.name}</p>
                  <p className="break-words text-xs text-muted-foreground">
                    {check.status === "healthy" ? "Connected" : check.detail}
                    {check.count !== null ? " · " + check.count + " records" : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{report.scope}</p>
          <p className="text-xs text-muted-foreground">Last checked: {new Date(report.checkedAt).toLocaleString()}</p>
          <div className="mt-4 rounded-xl border border-border p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">Cloudflare runtime monitoring</p>
              {cloudflareReport?.connected
                ? <span className="text-xs font-semibold text-green-700">Connected</span>
                : <span className="text-xs font-semibold text-amber-700">Not connected</span>}
            </div>
            {cloudflareError && <p role="alert" className="mt-2 text-xs text-destructive">{cloudflareError}</p>}
            {cloudflareReport && (
              <>
                <p className="mt-2 text-sm">{cloudflareReport.connected
                  ? cloudflareReport.activeIssues + " active issue(s) · " + cloudflareReport.activeOccurrences + " occurrence(s)"
                  : cloudflareReport.message}</p>
                {cloudflareReport.issues.map((issue) => (
                  <div key={issue.id} className="mt-2 rounded-lg bg-muted/50 p-2">
                    <p className="text-sm font-medium">{issue.title}</p>
                    <p className="text-xs text-muted-foreground">{issue.count} occurrence(s) · Last seen {new Date(issue.lastObserved).toLocaleString()}</p>
                  </div>
                ))}
                {cloudflareReport.connected && cloudflareReport.issues.length === 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">No active issues reported for the staging Worker.</p>
                )}
              </>
            )}
          </div>
        </div>
      )}
      {!report && !error && (
        <p className="mt-3 text-sm text-muted-foreground">
          Run a check to test database connectivity and access to the main HomeStaff tables. This check does not change any data.
        </p>
      )}
    </section>
  );
}
