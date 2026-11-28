import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin sign in — HomeStaff Zimbabwe" },
      { name: "description", content: "Sign in to the HomeStaff Zimbabwe admin area." },
      { property: "og:title", content: "Admin sign in — HomeStaff Zimbabwe" },
      { property: "og:description", content: "Sign in to the HomeStaff Zimbabwe admin area." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setError(error.message);
      navigate({ to: "/admin", replace: true });
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/admin` },
      });
      setBusy(false);
      if (error) return setError(error.message);
      if (data.session) navigate({ to: "/admin", replace: true });
      else setInfo("Check your email and tap the confirmation link, then sign in here.");
    }
  }

  return (
    <div className="mx-auto max-w-sm px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
        <ShieldCheck className="h-7 w-7 text-primary" />
        <h1 className="mt-3 text-2xl font-extrabold text-navy">{mode === "signin" ? "Admin sign in" : "Create admin account"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">For the HomeStaff Zimbabwe team only.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-navy">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-12 w-full rounded-lg border border-input bg-background px-3 text-base outline-hidden focus:border-primary" />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-medium text-navy">Password</label>
            <input id="password" type="password" required minLength={8} autoComplete={mode === "signin" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 h-12 w-full rounded-lg border border-input bg-background px-3 text-base outline-hidden focus:border-primary" />
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {info && <p className="rounded-lg bg-primary-soft p-3 text-sm text-navy">{info}</p>}
          <button type="submit" disabled={busy} className="h-12 w-full rounded-lg bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
            {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
          </button>
        </form>
        <button type="button" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(null); setInfo(null); }} className="mt-4 w-full text-center text-sm font-medium text-primary">
          {mode === "signin" ? "First time? Create the admin account" : "Already have an account? Sign in"}
        </button>
      </div>
    </div>
  );
}
