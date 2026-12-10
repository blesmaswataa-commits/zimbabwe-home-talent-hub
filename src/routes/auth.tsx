import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass, Field, FormError, errorMessage } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/language";
import { checkPasswordExposure } from "@/lib/password-security.functions";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { recovery?: boolean; welcome?: "employer"; next?: "interviews" | "register" | "profile" | "post-job" | "shortlist" | "applications" | "saved-jobs" | "my-vacancies" | "account" | "list" | "billing" | "requests" | "accommodation" | "home-services" | "marketplace" | "rentals"; jobId?: string; intent?: "message" } => ({
    ...(s["recovery"] === true || s["recovery"] === "true" ? { recovery: true } : {}),
    ...(s["welcome"] === "employer" ? { welcome: "employer" } : {}),
    ...(typeof s["jobId"] === "string" && /^[0-9a-f-]{36}$/i.test(s["jobId"]) ? { jobId: s["jobId"] } : {}),
    ...(s["intent"] === "message" ? { intent: "message" as const } : {}),
    ...(s["next"] === "interviews" || s["next"] === "register" || s["next"] === "profile" || s["next"] === "post-job" || s["next"] === "shortlist" || s["next"] === "applications" || s["next"] === "saved-jobs" || s["next"] === "my-vacancies" || s["next"] === "account" || s["next"] === "list" || s["next"] === "billing" || s["next"] === "requests" || s["next"] === "accommodation" || s["next"] === "home-services" || s["next"] === "marketplace" || s["next"] === "rentals" ? { next: s["next"] as "interviews" | "register" | "profile" | "post-job" | "shortlist" | "applications" | "saved-jobs" | "my-vacancies" | "account" | "list" | "billing" | "requests" | "accommodation" | "home-services" | "marketplace" | "rentals" } : {}),
  }),
  head: () => ({ meta: [...meta("Secure sign in — HomeStaff Zimbabwe", "Sign in to manage your HomeStaff account.").meta, { name: "robots", content: "noindex" }] }),
  component: Auth,
});


async function verifyPasswordNotCompromised(candidate: string) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(candidate)));
  const hash = Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
  const result = await checkPasswordExposure({ data: { prefix: hash.slice(0, 5), suffix: hash.slice(5) } });
  if (result.compromised) {
    throw new Error(`This password has appeared in known data breaches (${result.count.toLocaleString()} times). Please choose a different password.`);
  }
}

function Auth() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { recovery, next, welcome, jobId, intent } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "verify-signup" | "reset" | "verify-recovery" | "recovery">(recovery ? "recovery" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [accountTypes, setAccountTypes] = useState<string[]>(next === "register" ? ["worker"] : ["individual"]);
  const accountCategories = [
    ["individual", "Personal use", "Browse HomeStaff and manage your own account."],
    ["worker", "Find work", "Create a worker profile and apply for jobs."],
    ["employer", "Hire workers", "Post vacancies and manage applicants."],
    ["property_owner", "List property", "Advertise property for sale or rent."],
    ["estate_agent", "Estate agent", "Promote property listings for clients."],
    ["letting_agent", "Letting agent", "Manage rentals and tenant enquiries."],
    ["hotel_lodge_guesthouse", "Accommodation provider", "List a hotel, lodge or guesthouse."],
    ["business", "Business", "Create a business presence on HomeStaff."],
    ["home_service_provider", "Offer services", "Advertise home and local services."],
    ["seller", "Buy & sell", "List products and trade with others."],
    ["property_manager", "Property manager", "Manage properties and related enquiries."],
    ["property_professional", "Property professional", "Offer property-related professional services."],
  ] as const;
  function toggleAccountType(value: string, checked: boolean) {
    setAccountTypes(current => {
      if (checked) return value === "individual" ? ["individual"] : [...current.filter(v => v !== "individual"), value];
      const nextTypes = current.filter(v => v !== value);
      return nextTypes.length ? nextTypes : ["individual"];
    });
  }
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function destination(preferred?: "register" | "profile" | "post-job" | "account") {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    if (role.error) throw role.error;
    const target = jobId ? "/vacancy" : preferred === "register" ? "/register" : preferred === "profile" ? "/profile" : preferred === "post-job" ? "/post-job" : preferred === "account" ? "/account" : next === "register" ? "/register" : next === "profile" ? "/profile" : next === "list" ? "/list" : next === "billing" ? "/billing" : next === "requests" ? "/requests" : next === "post-job" ? "/post-job"
      : next === "shortlist" ? "/shortlist"
      : next === "applications" ? "/applications"
      : next === "saved-jobs" ? "/saved-jobs"
      : next === "my-vacancies" ? "/my-vacancies"
      : next === "accommodation" ? "/accommodation" : next === "home-services" ? "/home-services" : next === "marketplace" ? "/marketplace" : next === "rentals" ? "/rentals" : next === "interviews" ? "/interviews"
      : role.data ? "/admin" : "/account";
    if (jobId) await navigate({ to: "/vacancy", search: { jobId, intent: intent ?? undefined }, replace: true });
    else if (target === "/account" && (preferred === "account" || welcome === "employer")) await navigate({ to: "/account", search: { welcome: "employer" }, replace: true });
    else await navigate({ to: target, replace: true });
  }

  useEffect(() => {
    if (!recovery) void supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
      const target = jobId ? "/vacancy" : welcome === "employer" ? "/account" : next === "register" ? "/register" : next === "profile" ? "/profile" : next === "list" ? "/list" : next === "billing" ? "/billing" : next === "post-job" ? "/post-job" : next === "shortlist" ? "/shortlist" : next === "applications" ? "/applications" : next === "saved-jobs" ? "/saved-jobs" : next === "my-vacancies" ? "/my-vacancies" : next === "accommodation" ? "/accommodation" : next === "home-services" ? "/home-services" : next === "marketplace" ? "/marketplace" : next === "rentals" ? "/rentals" : next === "interviews" ? "/interviews" : role.data ? "/admin" : "/account";
      if (jobId) await navigate({ to: "/vacancy", search: { jobId, intent: intent ?? undefined }, replace: true });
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
        await verifyPasswordNotCompromised(password);
        const r = await supabase.auth.signUp({
          email: email.trim(), password,
          options: {
            data: { account_types: accountTypes, account_type: accountTypes.includes("worker") ? "worker" : accountTypes.includes("employer") ? "employer" : "individual" },
            emailRedirectTo: `${window.location.origin}/auth?next=${next === "register" || accountTypes.includes("worker") ? "register" : "account"}`,
          },
        });
        if (r.error) throw r.error;
        // Supabase intentionally returns an obfuscated user with no identities for an existing email
        // when email confirmation is enabled. Do not send that user to an OTP screen: no new code was sent.
        if (r.data.user && Array.isArray(r.data.user.identities) && r.data.user.identities.length === 0) {
          throw new Error("We couldn't create a new account with these details. If you already have a HomeStaff account, sign in or use Forgot password. If this is a new email address, check it and try again.");
        }
        if (r.data.session) await destination(next === "register" || accountTypes.includes("worker") ? "register" : "account");
        else { setMode("verify-signup"); setInfo("A verification code has been sent to your email. Enter it here to confirm your address and continue to your HomeStaff profile."); }
      } else if (mode === "verify-signup") {
        const r = await supabase.auth.verifyOtp({ email: email.trim(), token: recoveryCode.trim(), type: "email" });
        if (r.error) throw r.error;
        setRecoveryCode("");
        await destination(next === "register" || accountTypes.includes("worker") ? "register" : "account");
      } else if (mode === "reset") {
        const r = await supabase.auth.resetPasswordForEmail(email.trim());
        if (r.error) throw r.error;
        setMode("verify-recovery");
        setInfo("An 8-digit password reset code has been sent to your email. Enter it here to continue.");
      } else if (mode === "verify-recovery") {
        const r = await supabase.auth.verifyOtp({ email: email.trim(), token: recoveryCode.trim(), type: "recovery" });
        if (r.error) throw r.error;
        setMode("recovery");
        setRecoveryCode("");
        setInfo("Email verified. Choose your new password.");
      } else {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error(t("auth.freshLink"));
        await verifyPasswordNotCompromised(password);
        const r = await supabase.auth.updateUser({ password });
        if (r.error) throw r.error;
        setInfo(t("auth.updated"));
        await navigate({ to: "/account", replace: true });
      }
    } catch (e) { setError(errorMessage(e)); }
    finally { setBusy(false); }
  }

  function change(nextMode: typeof mode) {
    setMode(nextMode); setInfo(null); setError(null); setPassword(""); setConfirmPassword(""); setRecoveryCode("");
    setShowPassword(false); setShowConfirmPassword(false);
  }
  const passwordLabel = mode === "recovery" ? t("auth.newPassword") : t("auth.password");
  const passwordType = showPassword ? "text" : "password";

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <ShieldCheck className="size-9 text-primary" />
        <h1 className="mt-4 text-2xl font-extrabold text-navy">
          {mode === "signin" ? t("auth.signin") : mode === "signup" ? t("auth.signup") : mode === "reset" ? t("auth.reset") : mode === "verify-recovery" || mode === "verify-signup" ? "Enter verification code" : t("auth.newPassword")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("auth.brand")}</p>
        <form onSubmit={send} className="mt-7 space-y-5">
          {mode === "signup" && (
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-navy">Create one HomeStaff account for everyone</legend>
              <p className="text-xs leading-5 text-muted-foreground">What brings you to HomeStaff? Select all that apply. You can change these categories later in your profile, and one account gives you access to the whole marketplace.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {accountCategories.map(([value, label, description]) => (
                  <label key={value} className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors ${accountTypes.includes(value) ? "border-primary bg-primary-soft" : "border-border"}`}>
                    <input type="checkbox" name="accountTypes" value={value} checked={accountTypes.includes(value)} onChange={e => toggleAccountType(value, e.target.checked)} className="mt-1 accent-primary" />
                    <span><span className="block text-sm font-semibold text-navy">{label}</span><span className="mt-1 block text-xs text-muted-foreground">{description}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {mode !== "recovery" && <Field label={t("auth.email")}><input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></Field>}
          {(mode === "verify-recovery" || mode === "verify-signup") && (
            <Field label="Email verification code" hint="Enter the 6–8 digit code from your email.">
              <input type="text" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" minLength={6} maxLength={8} value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value.replace(/\D/g, "").slice(0, 8))} className={inputClass} />
            </Field>
          )}
          {mode !== "reset" && mode !== "verify-recovery" && mode !== "verify-signup" && (
            <Field label={passwordLabel} {...(mode === "signup" ? { hint: "Use at least 8 characters. You will confirm this password below." } : {})}>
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
          <Button type="submit" disabled={busy || (mode === "signup" && password !== confirmPassword) || ((mode === "verify-recovery" || mode === "verify-signup") && (recoveryCode.length < 6 || recoveryCode.length > 8))} className="h-12 w-full">
            {busy ? t("auth.busy") : mode === "signin" ? t("auth.signin") : mode === "signup" ? t("auth.signup") : mode === "reset" ? t("auth.sendReset") : mode === "verify-recovery" || mode === "verify-signup" ? "Verify code" : t("auth.updatePassword")}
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
