import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass, Field, FormError, errorMessage } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/language";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { recovery?: boolean; next?: "interviews" | "register" | "shortlist" | "applications" | "saved-jobs" | "my-vacancies" } => ({
    ...(s["recovery"] === true || s["recovery"] === "true" ? { recovery: true } : {}),
    ...(s["next"] === "interviews" || s["next"] === "register" || s["next"] === "shortlist" || s["next"] === "applications" || s["next"] === "saved-jobs" || s["next"] === "my-vacancies" ? { next: s["next"] as "interviews" | "register" | "shortlist" | "applications" | "saved-jobs" | "my-vacancies" } : {}),
  }),
  head: () => ({
    meta: [
      ...meta(
        "Secure sign in — HomeStaff Zimbabwe",
        "Sign in to manage private interviews or administer HomeStaff Zimbabwe.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Auth,
});
function Auth() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { recovery, next } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup" | "reset" | "recovery">(
      recovery ? "recovery" : "signin",
    ),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<string | null>(null),
    [info, setInfo] = useState<string | null>(null);
  useEffect(() => {
    if (!recovery)
      void supabase.auth.getUser().then(async ({ data }) => {
        if (!data.user) return;
        const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
        await navigate({
          to: next === "register" ? "/register" : next === "shortlist" ? "/shortlist" : next === "applications" ? "/applications" : next === "saved-jobs" ? "/saved-jobs" : next === "my-vacancies" ? "/my-vacancies" : next === "interviews" || !role.data ? "/interviews" : "/admin",
          replace: true,
        });
      });
  }, [navigate, recovery, next]);
  async function destination() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    await navigate({
      to: next === "register" ? "/register" : next === "shortlist" ? "/shortlist" : next === "applications" ? "/applications" : next === "saved-jobs" ? "/saved-jobs" : next === "my-vacancies" ? "/my-vacancies" : next === "interviews" || !role.data ? "/interviews" : "/admin",
      replace: true,
    });
  }
  async function send(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === "signin") {
        const r = await supabase.auth.signInWithPassword({ email, password });
        if (r.error) throw r.error;
        await destination();
      } else if (mode === "signup") {
        const r = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth?next=${next === 'register' ? 'register' : next === 'shortlist' ? 'shortlist' : next === 'applications' ? 'applications' : next === 'saved-jobs' ? 'saved-jobs' : next === 'my-vacancies' ? 'my-vacancies' : 'interviews'}` },
        });
        if (r.error) throw r.error;
        if (r.data.session) await destination();
        else
          setInfo(
            t("auth.confirm"),
          );
      } else if (mode === "reset") {
        const r = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth?recovery=true`,
        });
        if (r.error) throw r.error;
        setInfo(t("auth.resetSent"));
      } else {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error(t("auth.freshLink"));
        const r = await supabase.auth.updateUser({ password });
        if (r.error) throw r.error;
        setInfo(t("auth.updated"));
        await destination();
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  function change(next: typeof mode) {
    setMode(next);
    setInfo(null);
    setError(null);
  }
  return (
    <div className="mx-auto max-w-sm px-4 py-12">
      <ShieldCheck className="size-8 text-primary" />
      <h1 className="mt-4 text-2xl font-extrabold text-navy">
        {mode === "signin"
          ? t("auth.signin")
          : mode === "signup"
            ? t("auth.signup")
            : mode === "reset"
              ? t("auth.reset")
              : t("auth.newPassword")}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("auth.brand")}</p>
      <form onSubmit={send} className="mt-7 space-y-5">
        {mode !== "recovery" && (
          <Field label={t("auth.email")}>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
        )}
        {mode !== "reset" && (
          <Field label={mode === "recovery" ? t("auth.newPassword") : t("auth.password")}>
            <input
              type="password"
              required
              minLength={8}
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
        )}
        <FormError error={error} />
        {info && (
          <p role="status" className="rounded-lg bg-primary-soft p-3 text-sm text-navy">
            {info}
          </p>
        )}
        <Button type="submit" disabled={busy} className="h-12 w-full">
          {busy
            ? t("auth.busy")
            : mode === "signin"
              ? t("auth.signin")
              : mode === "signup"
                ? t("auth.signup")
                : mode === "reset"
                  ? t("auth.sendReset")
                  : t("auth.updatePassword")}
        </Button>
      </form>
      {mode === "signin" ? (
        <div className="mt-4 flex flex-col gap-2">
          <Button variant="link" onClick={() => change("reset")}>
            {t("auth.forgot")}
          </Button>
          <Button variant="link" onClick={() => change("signup")}>
            {t("auth.createHome")}
          </Button>
        </div>
      ) : (
        <Button variant="link" className="mt-4 w-full" onClick={() => change("signin")}>
          {t("auth.back")}
        </Button>
      )}
    </div>
  );
}
