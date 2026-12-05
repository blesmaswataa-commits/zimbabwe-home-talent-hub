import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass, Field, FormError, errorMessage } from "@/components/site/forms";
import { meta } from "@/components/site/page";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { recovery?: boolean; next?: "interviews" | "register" | "shortlist" } => ({
    ...(s["recovery"] === true || s["recovery"] === "true" ? { recovery: true } : {}),
    ...(s["next"] === "interviews" || s["next"] === "register" || s["next"] === "shortlist" ? { next: s["next"] as "interviews" | "register" | "shortlist" } : {}),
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
          to: next === "register" ? "/register" : next === "shortlist" ? "/shortlist" : next === "interviews" || !role.data ? "/interviews" : "/admin",
          replace: true,
        });
      });
  }, [navigate, recovery, next]);
  async function destination() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    const role = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    await navigate({
      to: next === "register" ? "/register" : next === "shortlist" ? "/shortlist" : next === "interviews" || !role.data ? "/interviews" : "/admin",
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
          options: { emailRedirectTo: `${window.location.origin}/auth?next=${next === 'register' ? 'register' : next === 'shortlist' ? 'shortlist' : 'interviews'}` },
        });
        if (r.error) throw r.error;
        if (r.data.session) await destination();
        else
          setInfo(
            "Check your email to confirm your account, then sign in. Creating an account does not grant admin access.",
          );
      } else if (mode === "reset") {
        const r = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth?recovery=true`,
        });
        if (r.error) throw r.error;
        setInfo("If an account exists for this email, a password reset link has been sent.");
      } else {
        const { data } = await supabase.auth.getUser();
        if (!data.user) throw new Error("Open a fresh password reset link from your email first.");
        const r = await supabase.auth.updateUser({ password });
        if (r.error) throw r.error;
        setInfo("Password updated.");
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
          ? "Sign in"
          : mode === "signup"
            ? "Create account"
            : mode === "reset"
              ? "Reset password"
              : "Choose a new password"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">HomeStaff Zimbabwe · Workers, employers & team</p>
      <form onSubmit={send} className="mt-7 space-y-5">
        {mode !== "recovery" && (
          <Field label="Email">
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
          <Field label={mode === "recovery" ? "New password" : "Password"}>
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
            ? "Please wait…"
            : mode === "signin"
              ? "Sign in"
              : mode === "signup"
                ? "Create account"
                : mode === "reset"
                  ? "Send reset link"
                  : "Update password"}
        </Button>
      </form>
      {mode === "signin" ? (
        <div className="mt-4 flex flex-col gap-2">
          <Button variant="link" onClick={() => change("reset")}>
            Forgot password?
          </Button>
          <Button variant="link" onClick={() => change("signup")}>
            Create a HomeStaff account
          </Button>
        </div>
      ) : (
        <Button variant="link" className="mt-4 w-full" onClick={() => change("signin")}>
          Back to sign in
        </Button>
      )}
    </div>
  );
}
