import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X, LogOut, LayoutDashboard, Activity, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import { supabase } from "@/integrations/supabase/client";
import { LogoMark } from "./logo";

const NAV = [
  { to: "/explore", label: "Explore HomeStaff" },
  { to: "/workers", label: "nav.workers" },
  { to: "/jobs", label: "nav.jobs" },
  { to: "/how-it-works", label: "nav.how" },
  { to: "/pricing", label: "nav.forWorkers" },
] as const;

function LanguageSelect({ mobile = false }: { mobile?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return <select aria-label="Choose language" value={language} onChange={(event) => setLanguage(event.target.value as "en" | "sn" | "nd")} className={mobile ? "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold text-navy" : "h-10 rounded-xl border border-border bg-background px-3 text-xs font-bold text-navy"}>
    <option value="en">English</option><option value="sn">Shona</option><option value="nd">Ndebele</option>
  </select>;
}

type SignedInUser = { email: string; isAdmin: boolean };

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<SignedInUser | null>(null);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadUser(user: { id: string; email?: string }) {
      const role = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (active) setCurrentUser({ email: user.email ?? "", isAdmin: !role.error && !!role.data });
    }
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void loadUser({ id: data.user.id, email: data.user.email });
      else if (active) setCurrentUser(null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) { setCurrentUser(null); }
      else void loadUser({ id: session.user.id, email: session.user.email });
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setOpen(false);
    await navigate({ to: "/", replace: true });
  }

  const dashboardPath = currentUser?.isAdmin ? "/admin" : "/account";
  const accountLabel = currentUser?.isAdmin ? "Admin dashboard" : "My account";

  return (
    <header className="sticky top-0 z-40 border-b-2 border-gold/60 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)} aria-label="HomeStaff Zimbabwe home">
          <LogoMark /><span className="truncate text-[15px] font-extrabold tracking-tight text-forest-deep sm:text-base">HomeStaff<span className="text-forest"> Zimbabwe</span></span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV.map((item) => <Link key={item.to} to={item.to} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy" activeProps={{ className: "text-navy" }}>{t(item.label)}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/list" className="inline-flex h-10 items-center rounded-xl bg-gold px-3 text-sm font-extrabold text-forest-deep">Create a listing</Link>
          <Link to="/shortlist" className="text-sm font-semibold text-muted-foreground hover:text-navy">{t("nav.shortlist")}</Link>
          <Link to="/auth" search={{ next: "applications" }} className="text-sm font-semibold text-muted-foreground hover:text-navy">Applications</Link>
          <Link to="/auth" search={{ next: "saved-jobs" }} className="text-sm font-semibold text-muted-foreground hover:text-navy">Saved jobs</Link>
          <Link to="/auth" search={{ next: "my-vacancies" }} className="text-sm font-semibold text-muted-foreground hover:text-navy">My vacancies</Link>
          <Link to="/auth" search={{ next: "interviews" }} className="text-sm font-semibold text-muted-foreground hover:text-navy">{t("nav.interviews")}</Link>
          <LanguageSelect />
          {currentUser ? <>
            <Link to="/profile" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-bold text-navy hover:bg-muted"><Settings className="size-4" />My profile</Link><Link to={dashboardPath} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-soft px-3 text-sm font-bold text-navy"><LayoutDashboard className="size-4" />{accountLabel}</Link><Link to="/history" className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-navy"><Activity className="size-4" />My activity</Link>
            <span className="max-w-36 truncate text-xs text-muted-foreground" title={currentUser.email}>{currentUser.email}</span>
            <Button variant="outline" size="sm" onClick={() => void signOut()}><LogOut className="size-4" /> Sign out</Button>
          </> : <>
            <Link to="/auth" className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-bold text-navy transition hover:bg-muted">{t("nav.login")}</Link>
            <Link to="/register" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">{t("nav.register")}</Link>
          </>}
        </div>
        <Button variant="outline" size="icon" className="grid size-10 shrink-0 place-items-center rounded-xl border-border lg:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : t("nav.menu")} aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {open && <nav className="max-h-[calc(100dvh-4.5rem)] touch-pan-y overflow-y-auto overscroll-contain border-t border-border bg-background px-4 pb-5 pt-3 [webkit-overflow-scrolling:touch] lg:hidden" aria-label="Mobile navigation">
        {currentUser && <Link to="/profile" onClick={() => setOpen(false)} className="mb-3 flex h-12 items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/5 font-bold text-navy"><Settings className="size-4" />My profile</Link>}
        <div className="mb-3"><LanguageSelect mobile /></div>
        {NAV.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t(item.label)}</Link>)}
        <Link to="/list" onClick={() => setOpen(false)} className="mt-3 flex h-12 items-center justify-center rounded-xl bg-gold font-extrabold text-forest-deep">Create a listing</Link>
        <Link to="/shortlist" onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t("nav.shortlist")}</Link>
        <Link to="/auth" search={{ next: "applications" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">Applications</Link>
        <Link to="/auth" search={{ next: "saved-jobs" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">Saved jobs</Link>
        <Link to="/auth" search={{ next: "my-vacancies" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">My vacancies</Link>
        <Link to="/auth" search={{ next: "interviews" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t("nav.interviews")}</Link>
        {currentUser ? <>
          <Link to={dashboardPath} onClick={() => setOpen(false)} className="mt-4 flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-soft font-bold text-navy"><LayoutDashboard className="size-4" />{accountLabel}</Link><Link to="/history" onClick={() => setOpen(false)} className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl border border-border font-bold text-navy"><Activity className="size-4" />My activity & projects</Link>
          <p className="mt-2 truncate text-center text-xs text-muted-foreground">{currentUser.email}</p>
          <Button variant="outline" className="mt-3 h-12 w-full" onClick={() => void signOut()}><LogOut className="size-4" /> Sign out</Button>
        </> : <>
          <Link to="/auth" onClick={() => setOpen(false)} className="mt-4 flex h-12 items-center justify-center rounded-xl border border-border font-bold text-navy">{t("nav.login")}</Link>
          <Link to="/register" onClick={() => setOpen(false)} className="mt-3 flex h-12 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">{t("nav.register")}</Link>
        </>}
      </nav>}
    </header>
  );
}
