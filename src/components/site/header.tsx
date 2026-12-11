import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X, LogOut, LayoutDashboard, Activity, Settings, MessageSquare, ChevronDown, BriefcaseBusiness, Heart, Bookmark, CalendarDays, Facebook, Megaphone } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import { supabase } from "@/integrations/supabase/client";
import { LogoMark } from "./logo";

const NAV = [
  { to: "/workers", label: "nav.workers" },
  { to: "/jobs", label: "nav.jobs" },
  { to: "/rentals", label: "nav.property" },
  { to: "/accommodation", label: "nav.stay" },
  { to: "/marketplace", label: "nav.marketplace" },
  { to: "/home-services", label: "nav.services" },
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
    async function loadUser(user: { id: string; email?: string | undefined }) {
      const role = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (active) setCurrentUser({ email: user.email ?? "", isAdmin: !role.error && !!role.data });
    }
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void loadUser({ id: data.user.id, email: data.user.email });
      else if (active) setCurrentUser(null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) setCurrentUser(null);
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
    <header className="sticky top-0 z-[70] border-b border-border/80 bg-background shadow-sm">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)} aria-label="HomeStaff Zimbabwe home">
          <LogoMark /><span className="truncate text-[15px] font-extrabold tracking-tight text-forest-deep sm:text-base">HomeStaff<span className="text-forest"> Zimbabwe</span></span>
        </Link>
        <nav className="hidden items-center gap-3 xl:flex 2xl:gap-4" aria-label="Main navigation">
          {NAV.map((item) => <Link key={item.to} to={item.to} className="whitespace-nowrap text-xs font-semibold text-muted-foreground transition-colors hover:text-primary 2xl:text-sm" activeProps={{ className: "text-navy" }}>{t(item.label)}</Link>)}
          <Link to="/pricing" className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-primary/30 bg-primary/5 px-2.5 py-2 text-xs font-extrabold text-primary transition hover:bg-primary/10 2xl:text-sm"><Megaphone className="size-3.5" /> Promote</Link>
        </nav>
        <div className="hidden items-center gap-1.5 xl:flex">
          <LanguageSelect />
          <a href="https://www.facebook.com/profile.php?id=61597445427932" target="_blank" rel="noopener noreferrer" aria-label="HomeStaff Zimbabwe on Facebook" title="Follow HomeStaff on Facebook" className="grid size-10 place-items-center rounded-xl text-primary transition hover:bg-primary-soft"><Facebook className="size-5" /></a>
          <Link to="/list" className="inline-flex h-10 items-center rounded-xl bg-gold px-2.5 text-xs font-extrabold text-forest-deep transition hover:brightness-95">Post a listing</Link>
          {currentUser ? (
            <details className="group relative">
              <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-xl bg-primary-soft px-3 text-sm font-bold text-navy [&::-webkit-details-marker]:hidden">
                <LayoutDashboard className="size-4" />{accountLabel}<ChevronDown className="size-4 transition group-open:rotate-180" />
              </summary>
              <div className="absolute right-0 top-full z-[90] mt-2 w-64 rounded-2xl border border-border bg-card p-2 shadow-xl">
                <p className="truncate px-3 py-2 text-xs text-muted-foreground" title={currentUser.email}>{currentUser.email}</p>
                <Link to={dashboardPath} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><LayoutDashboard className="size-4" />{accountLabel}</Link>
                <Link to="/billing" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-extrabold text-primary hover:bg-primary/5"><Megaphone className="size-4" />Promote / Boost</Link>
                <Link to="/inbox" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><MessageSquare className="size-4" />Inbox</Link>
                <Link to="/shortlist" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><Heart className="size-4" />Shortlist</Link>
                <Link to="/applications" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><BriefcaseBusiness className="size-4" />Applications</Link>
                <Link to="/saved-jobs" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><Bookmark className="size-4" />Saved jobs</Link>
                <Link to="/my-vacancies" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><BriefcaseBusiness className="size-4" />My vacancies</Link>
                <Link to="/interviews" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><CalendarDays className="size-4" />Interviews</Link>
                <Link to="/profile" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><Settings className="size-4" />Profile settings</Link>
                <Link to="/history" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-muted"><Activity className="size-4" />My activity & projects</Link>
                <button type="button" onClick={() => void signOut()} className="mt-1 flex w-full items-center gap-2 rounded-xl border-t border-border px-3 py-3 text-left text-sm font-semibold text-rose-800 hover:bg-rose-50"><LogOut className="size-4" />Log out</button>
              </div>
            </details>
          ) : <>
            <Link to="/auth" className="inline-flex h-10 items-center rounded-xl bg-emerald-700 px-3 text-xs font-bold text-white transition hover:bg-emerald-800">{t("nav.login")}</Link>
            <Link to="/auth" search={{ next: "register" }} className="inline-flex h-10 items-center rounded-xl border border-primary/70 px-2.5 text-xs font-bold text-primary transition hover:bg-primary-soft">I’m looking for work</Link><Link to="/auth" search={{ welcome: "employer" }} className="inline-flex h-10 items-center rounded-xl bg-primary px-2.5 text-xs font-bold text-primary-foreground transition hover:bg-primary/90">I’m hiring</Link>
          </>}
        </div>
        <Button variant="outline" size="icon" className="grid size-10 shrink-0 place-items-center rounded-xl border-border xl:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : t("nav.menu")} aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {open && <nav className="max-h-[calc(100dvh-4.5rem)] touch-pan-y overflow-y-auto overscroll-contain border-t border-border bg-background px-4 pb-24 pt-3 [webkit-overflow-scrolling:touch] xl:hidden" aria-label="Mobile navigation">
        {!currentUser && <div className="mb-4 grid grid-cols-2 gap-3">
          <Link to="/auth" onClick={() => setOpen(false)} className="col-span-2 flex h-12 items-center justify-center rounded-xl bg-emerald-700 font-bold text-white">{t("nav.login")}</Link>
          <Link to="/auth" search={{ next: "register" }} onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-xl border border-primary px-2 text-center text-sm font-bold text-primary">I’m looking for work</Link><Link to="/auth" search={{ welcome: "employer" }} onClick={() => setOpen(false)} className="flex h-12 items-center justify-center rounded-xl bg-primary px-2 text-center text-sm font-bold text-primary-foreground">I’m hiring</Link>
        </div>}
        <div className="mb-3"><LanguageSelect mobile /></div>
        {NAV.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t(item.label)}</Link>)}
        <Link to="/explore" onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-primary">Explore all HomeStaff</Link>
        <Link to="/pricing" onClick={() => setOpen(false)} className="flex items-center gap-2 border-b border-border py-3.5 text-base font-extrabold text-primary"><Megaphone className="size-5" /> Promote / Advertise with HomeStaff</Link>
        <a href="https://www.facebook.com/profile.php?id=61597445427932" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 border-b border-border py-3.5 text-base font-semibold text-primary"><Facebook className="size-5" /> Follow HomeStaff on Facebook</a>
        <Link to="/list" onClick={() => setOpen(false)} className="mt-3 flex h-12 items-center justify-center rounded-xl bg-gold font-extrabold text-forest-deep">Post a listing</Link>
        {currentUser && <section className="mt-5 rounded-2xl border border-primary/20 bg-primary-soft/40 p-3" aria-label="Your account">
          <p className="mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground">Your account</p>
          <p className="mb-2 truncate px-1 text-xs text-muted-foreground">{currentUser.email}</p>
          <div className="grid gap-1">
            <Link to={dashboardPath} onClick={() => setOpen(false)} className="rounded-xl bg-primary px-3 py-3 font-bold text-primary-foreground">{accountLabel}</Link>
            <Link to="/billing" onClick={() => setOpen(false)} className="rounded-xl bg-primary/10 px-3 py-3 text-sm font-extrabold text-primary">Promote / Boost your listing</Link>
            <Link to="/inbox" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">Inbox</Link>
            <Link to="/shortlist" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">Shortlist</Link>
            <Link to="/applications" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">Applications</Link>
            <Link to="/saved-jobs" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">Saved jobs</Link>
            <Link to="/my-vacancies" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">My vacancies</Link>
            <Link to="/interviews" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">Interviews</Link>
            <Link to="/profile" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">Profile settings</Link>
            <Link to="/history" onClick={() => setOpen(false)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy hover:bg-background">My activity & projects</Link>
          </div>
          <Button className="mt-3 h-11 w-full justify-center rounded-xl border border-rose-900 bg-rose-900 font-semibold text-white hover:bg-rose-950" onClick={() => void signOut()}><LogOut className="size-4" />Log out</Button>
        </section>}
      </nav>}
    </header>
  );
}
