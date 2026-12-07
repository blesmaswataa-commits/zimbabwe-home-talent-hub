import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X, LogOut, LayoutDashboard, Activity, Settings, MessageSquare } from "lucide-react";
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
    <header className="sticky top-0 z-[70] border-b-2 border-gold/60 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)} aria-label="HomeStaff Zimbabwe home">
          <LogoMark /><span className="truncate text-[15px] font-extrabold tracking-tight text-forest-deep sm:text-base">HomeStaff<span className="text-forest"> Zimbabwe</span></span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {currentUser && <Link to="/inbox" onClick={() => setOpen(false)} className="flex items-center gap-2 border-b border-border py-3.5 text-base font-semibold text-navy"><MessageSquare className="size-4 text-primary"/>Inbox</Link>}
        {NAV.map((item) => <Link key={item.to} to={item.to} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy" activeProps={{ className: "text-navy" }}>{t(item.label)}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/list" className="inline-flex h-10 items-center rounded-xl bg-gold px-3 text-sm font-extrabold text-forest-deep">Create a listing</Link>
        <Link to={currentUser ? "/shortlist" : "/auth"} {...(!currentUser ? { search: { next: "shortlist" as const } } : {})} className="text-sm font-semibold text-muted-foreground hover:text-navy">{t("nav.shortlist")}</Link>
          <Link to={currentUser ? "/applications" : "/auth"} {...(!currentUser ? { search: { next: "applications" as const } } : {})} className="text-sm font-semibold text-muted-foreground hover:text-navy">Applications</Link>
          <Link to={currentUser ? "/saved-jobs" : "/auth"} {...(!currentUser ? { search: { next: "saved-jobs" as const } } : {})} className="text-sm font-semibold text-muted-foreground hover:text-navy">Saved jobs</Link>
          <Link to={currentUser ? "/my-vacancies" : "/auth"} {...(!currentUser ? { search: { next: "my-vacancies" as const } } : {})} className="text-sm font-semibold text-muted-foreground hover:text-navy">My vacancies</Link>
          <Link to={currentUser ? "/interviews" : "/auth"} {...(!currentUser ? { search: { next: "interviews" as const } } : {})} className="text-sm font-semibold text-muted-foreground hover:text-navy">{t("nav.interviews")}</Link>
          <LanguageSelect />
          {currentUser ? <>
            <Link to={dashboardPath} className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary-soft px-3 text-sm font-bold text-navy"><LayoutDashboard className="size-4" />{accountLabel}</Link><Link to="/profile" className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm font-bold text-navy hover:bg-muted"><Settings className="size-4" />Profile settings</Link><Link to="/history" className="inline-flex h-10 items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-navy"><Activity className="size-4" />My activity & projects</Link>
            <span className="max-w-36 truncate text-xs text-muted-foreground" title={currentUser.email}>{currentUser.email}</span>
            <Button size="sm" onClick={() => void signOut()} className="border border-rose-900 bg-rose-900 text-white hover:bg-rose-950 hover:text-white"><LogOut className="size-4" /> Log out</Button>
          </> : <>
            <Link to="/auth" className="inline-flex h-10 items-center rounded-xl bg-emerald-600 px-4 text-sm font-bold text-white transition hover:bg-emerald-700">{t("nav.login")}</Link>
            <Link to="/register" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">{t("nav.register")}</Link>
          </>}
        </div>
        <Button variant="outline" size="icon" className="grid size-10 shrink-0 place-items-center rounded-xl border-border lg:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : t("nav.menu")} aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {open && <nav className="max-h-[calc(100dvh-4.5rem)] touch-pan-y overflow-y-auto overscroll-contain border-t border-border bg-background px-4 pb-24 pt-3 [webkit-overflow-scrolling:touch] lg:hidden" aria-label="Mobile navigation">
        {currentUser && <Link to="/inbox" onClick={() => setOpen(false)} className="flex items-center gap-2 border-b border-border py-3.5 text-base font-semibold text-navy"><MessageSquare className="size-4 text-primary"/>Inbox</Link>}
        {currentUser && <section className="mb-4 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-background to-gold/10 p-3 shadow-sm" aria-label="Your account">
          <p className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">Your account</p>
          <div className="grid gap-2">
            <Link to={dashboardPath} onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 rounded-xl bg-primary px-3.5 py-3 font-bold text-primary-foreground shadow-sm transition hover:opacity-90"><LayoutDashboard className="size-5 shrink-0" /><span>{accountLabel}</span><span className="ml-auto text-xs opacity-80">Open</span></Link>
            <Link to="/profile" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 font-semibold text-navy transition hover:border-primary/40 hover:bg-muted"><Settings className="size-5 shrink-0 text-primary" /><span>Profile settings</span><span className="ml-auto text-xs text-muted-foreground">Edit</span></Link>
            <Link to="/history" onClick={() => setOpen(false)} className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-background px-3.5 py-3 font-semibold text-navy transition hover:border-primary/40 hover:bg-muted"><Activity className="size-5 shrink-0 text-primary" /><span>My activity & projects</span><span className="ml-auto text-xs text-muted-foreground">View</span></Link>
          </div>
          <p className="mt-3 truncate border-t border-border/70 px-1 pt-3 text-xs text-muted-foreground" title={currentUser.email}>{currentUser.email}</p>
          <Button className="mt-3 h-11 w-full justify-center rounded-xl border border-rose-900 bg-rose-900 font-semibold text-white hover:bg-rose-950" onClick={() => void signOut()}><LogOut className="size-4" /> Log out</Button>
        </section>}
        {!currentUser && <div className="mb-4 grid grid-cols-2 gap-3">
          <Link to="/auth" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-xl bg-emerald-600 font-bold text-white transition hover:bg-emerald-700">{t("nav.login")}</Link>
          <Link to="/register" onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground transition hover:bg-primary/90">{t("nav.register")}</Link>
        </div>}
        <div className="mb-3"><LanguageSelect mobile /></div>
        {NAV.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t(item.label)}</Link>)}
        <Link to="/list" onClick={() => setOpen(false)} className="mt-3 flex h-12 items-center justify-center rounded-xl bg-gold font-extrabold text-forest-deep">Create a listing</Link>
        <Link to={currentUser ? "/shortlist" : "/auth"} {...(!currentUser ? { search: { next: "shortlist" as const } } : {})} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t("nav.shortlist")}</Link>
        <Link to={currentUser ? "/applications" : "/auth"} {...(!currentUser ? { search: { next: "applications" as const } } : {})} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">Applications</Link>
        <Link to={currentUser ? "/saved-jobs" : "/auth"} {...(!currentUser ? { search: { next: "saved-jobs" as const } } : {})} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">Saved jobs</Link>
        <Link to={currentUser ? "/my-vacancies" : "/auth"} {...(!currentUser ? { search: { next: "my-vacancies" as const } } : {})} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">My vacancies</Link>
        <Link to={currentUser ? "/interviews" : "/auth"} {...(!currentUser ? { search: { next: "interviews" as const } } : {})} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t("nav.interviews")}</Link>

      </nav>}
    </header>
  );
}
