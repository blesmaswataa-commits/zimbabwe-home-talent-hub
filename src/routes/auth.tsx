import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass, Field, FormError, errorMessage } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { recovery?: boolean; welcome?: "employer"; next?: "interviews" | "register" | "post-job" | "shortlist" | "applications" | "saved-jobs" | "my-vacancies" | "account" | "list" | "billing" | "requests"; jobId?: string; intent?: "message" } => ({
    ...(s["recovery"] === true || s["recovery"] === "true" ? { recovery: true } : {}),
    ...(s["welcome"] === "employer" ? { welcome: "employer" } : {}),
    ...(typeof s["jobId"] === "string" && /^[0-9a-f-]{36}$/i.test(s["jobId"]) ? { jobId: s["jobId"] } : {}),\n    ...(s["intent"] === "message" ? { intent: "message" as const } : {}),
    ...(s["next"] === "interviews" || s["next"] === "register" || s["next"] === "post-job" || s["next"] === "shortlist" || s["next"] === "applications" || s["next"] === "saved-jobs" || s["next"] === "my-vacancies" || s["next"] === "account" || s["next"] === "list" || s["next"] === "billing" || s["next"] === "requests" ? { next: s["next"] as "interviews" | "register" | "post-job" | "shortlist" | "applications" | "saved-jobs" | "my-vacancies" | "account" | "list" | "billing" | "requests" } : {}),
  }),
  head: () => ({ meta: [...meta("Secure sign in — HomeStaff Zimbabwe", "Sign in to manage your HomeStaff account.").meta, { name: "robots", content: "noindex" }] }),
  component: Auth,
});

function Auth() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { recovery, next, welcome, jobId, intent } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "reset" | "recovery">(recovery ? "recovery" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<"worker" | "employer">(next === "register" ? "worker" : "employer");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function destination(preferred?: "register" | "post-job" | "account") {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (role.error) throw role.error;
    const target = jobId ? "/vacancy" : preferred === "register" ? "/register" : preferred === "post-job" ? "/post-job" : preferred === "account" ? "/account" : next === "register" ? "/register" : next === "list" ? "/list" : next === "billing" ? "/billing" : next === "requests" ? "/requests" : next === "post-job" ? "/post-job"
      : next === "shortlist" ? "/shortlist"
      : next === "applications" ? "/applications"
      : next === "saved-jobs" ? "/saved-jobs"
      : next === "my-vacancies" ? "/my-vacancies"
      : next === "interviews" ? "/interviews"
      : role.data ? "/admin" : "/account";
    if (jobId) await navigate({ to: "/vacancy", search: { jobId, ...(intent ? { intent } : {}) }, replace: true });
    else if (target === "/account" && (preferred === "account" || welcome === "employer")) await navigate({ to: "/account", search: { welcome: "employer" }, replace: true });
    else await navigate({ to: target, replace: true });
  }

  useEffect(() => {
    if (!recovery) void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      const target = jobId ? "/vacancy" : welcome === "employer" ? "/account" : next === "register" ? "/register" : next === "list" ? "/list" : next === "billing" ? "/billing" : next === "post-job" ? "/post-job" : next === "shortlist" ? "/shortlist" : next === "applications" ? "/applications" : next === "saved-jobs" ? "/saved-jobs" : next === "my-vacancies" ? "/my-vacancies" : next === "interviews" ? "/interviews" : role.data ? "/admin" : "/account";
      if (jobId) await navigate({ to: "/vacancy", search: { jobId, ...(intent ? { intent } : {}) }, replace: true });
      else if (welcome === "employer") await navigate({ to: "/account", search: { welcome: "employer" }, replace: true });
      else await navigate({ to: target, replace: true });
    });
  }, [navigate, recovery, next, welcome, jobId, intent]);

  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setInfo(null);
    try {
      if (mode === "signin") {
        const r = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (r.error) throw r.error;
        await destination();
      } else if (mode === "signup") {
        if (password !== confirmPassword) throw new Error("Your passwords do not match. Please enter them again.");
        const r = await supabase.auth.signUp({
          email: email.trim(), password,
          options: {
            data: { account_type: accountType },
            emailRedirectTo: `${window.location.origin}/auth?next=${accountType === "worker" ? "register" : "account"}${accountType === "employer" ? "&welcome=employer" : ""}`,
          },
        });
        if (r.error) throw r.error;
        if (r.data.session) await destination(accountType === "worker" ? "register" : "account");
        else setInfo(accountType === "employer" ? "Check your email and tap the confirmation link. Once verified, you will be taken straight to your HomeStaff employer account." : t("auth.confirm"));
      } else if (mode === "reset") {
        const r = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth?recovery=true` });
        if (r.error) throw r.error;
        setInfo(t("auth.resetSent"));
      } else {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error(t("auth.freshLink"));
        const r = await supabase.auth.updateUser({ password });
        if (r.error) throw r.error;
        setInfo(t("auth.updated"));
        await navigate({ to: "/account", replace: true });
      }
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }

  function change(nextMode: typeof mode) {
    setMode(nextMode); setInfo(null); setError(null); setPassword(""); setConfirmPassword("");
    setShowPassword(false); setShowConfirmPassword(false);
  }
  const passwordLabel = mode === "recovery" ? t("auth.newPassword") : t("auth.password");
  const passwordType = showPassword ? "text" : "password";

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <ShieldCheck className="size-9 text-primary" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">
          {mode === "signin" ? t("auth.signin") : mode === "signup" ? t("auth.signup") : mode === "reset" ? t("auth.reset") : t("auth.newPassword")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("auth.brand")}</p>
        <form onSubmit={send} className="mt-7 space-y-5">
          {mode === "signup" && (
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-navy">How would you like to get started?</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${accountType === "worker" ? "border-primary bg-primary-soft" : "border-border"}`}>
                  <input type="radio" name="accountType" value="worker" checked={accountType === "worker"} onChange={() => setAccountType("worker")} className="mt-1 accent-primary" />
                  <span><span className="block font-semibold text-navy">Find work</span><span className="mt-1 block text-xs text-muted-foreground">Build your worker profile, upload your CV, browse vacancies and apply for opportunities.</span></span>
                </label>
                <label className={`flex cursor-pointer gap-3 rounded-xl border p-4 transition-colors ${accountType === "employer" ? "border-primary bg-primary-soft" : "border-border"}`}>
                  <input type="radio" name="accountType" value="employer" checked={accountType === "employer"} onChange={() => setAccountType("employer")} className="mt-1 accent-primary" />
                  <span><span className="block font-semibold text-navy">Hire workers</span><span className="mt-1 block text-xs text-muted-foreground">Post vacancies, find suitable workers, review applications and manage interviews.</span></span>
                </label>
              </div>
              <p className="text-xs text-muted-foreground">Choose one to get started. You can add the other role later in your profile and use both worker and employer features with the same account — no second registration is needed.</p>
            </fieldset>
          )}
          {mode !== "recovery" && <Field label={t("auth.email")}><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></Field>}
          {mode !== "reset" && (
            <Field label={passwordLabel} hint={mode === "signup" ? "Use at least 8 characters. You will confirm this password below." : undefined}>
              <div className="relative">
                <input type={passwordType} required minLength={mode === "signin" ? undefined : 8} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass + " pr-12"} />
                <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground hover:text-navy">{showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
              </div>
            </Field>
          )}
          {mode === "signup" && (
            <Field label="Confirm password">
              <div className="relative">
                <input type={showConfirmPassword ? "text" : "password"} required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClass + " pr-12"} />
                <button type="button" onClick={() => setShowConfirmPassword((v) => !v)} aria-label={showConfirmPassword ? "Hide confirmation password" : "Show confirmation password"} aria-pressed={showConfirmPassword} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-muted-foreground hover:text-navy">{showConfirmPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
              </div>
            </Field>
          )}
          <FormError error={error} />
          {info && <p role="status" className="rounded-lg bg-primary-soft p-3 text-sm text-navy">{info}</p>}
          <Button type="submit" disabled={busy || (mode === "signup" && password !== confirmPassword)} className="h-12 w-full">
            {busy ? t("auth.busy") : mode === "signin" ? t("auth.signin") : mode === "signup" ? t("auth.signup") : mode === "reset" ? t("auth.sendReset") : t("auth.updatePassword")}
          </Button>
        </form>
        {mode === "signin" ? (
          <div className="mt-4 flex flex-col gap-2">
            <Button variant="link" onClick={() => change("reset")}>{t("auth.forgot")}</Button>
            <Button variant="link" onClick={() => change("signup")}>{t("auth.createHome")}</Button>
          </div>
        ) : <Button variant="link" className="mt-4 w-full" onClick={() => change("signin")}>{t("auth.back")}</Button>}
      </div>
      <p className="mt-5 text-center text-xs leading-5 text-muted-foreground">One HomeStaff login gives you access to the services enabled on your profile. You can update your account roles later without creating another account.</p>
    </main>
  );
}
