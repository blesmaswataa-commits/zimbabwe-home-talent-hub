import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import { LogoMark } from "./logo";

const NAV = [
  { to: "/workers", label: "nav.workers" },
  { to: "/jobs", label: "nav.jobs" },
  { to: "/how-it-works", label: "nav.how" },
  { to: "/pricing", label: "nav.forWorkers" },
] as const;

function LanguageSelect({ mobile = false }: { mobile?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return (
    <select
      aria-label="Choose language"
      value={language}
      onChange={(event) => setLanguage(event.target.value as "en" | "sn" | "nd")}
      className={mobile ? "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold text-navy" : "h-10 rounded-xl border border-border bg-background px-3 text-xs font-bold text-navy"}
    >
      <option value="en">English</option>
      <option value="sn">Shona</option>
      <option value="nd">Ndebele</option>
    </select>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { t } = useLanguage();
  return (
    <header className="sticky top-0 z-40 border-b-2 border-gold/60 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)} aria-label="HomeStaff Zimbabwe home">
          <LogoMark />
          <span className="truncate text-[15px] font-extrabold tracking-tight text-forest-deep sm:text-base">HomeStaff<span className="text-forest"> Zimbabwe</span></span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV.map((item) => <Link key={item.to} to={item.to} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy" activeProps={{ className: "text-navy" }}>{t(item.label)}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <Link to="/shortlist" className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy">{t("nav.shortlist")}</Link>
          <Link to="/auth" search={{ next: "applications" }} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy">Applications</Link>
          <Link to="/auth" search={{ next: "saved-jobs" }} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy">Saved jobs</Link>
          <Link to="/auth" search={{ next: "my-vacancies" }} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy">My vacancies</Link>
          <Link to="/auth" search={{ next: "interviews" }} className="text-sm font-semibold text-muted-foreground transition-colors hover:text-navy">{t("nav.interviews")}</Link>
          <LanguageSelect />
          <Link to="/auth" className="inline-flex h-10 items-center rounded-xl border border-border px-4 text-sm font-bold text-navy transition hover:bg-muted">{t("nav.login")}</Link>
          <Link to="/register" className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90">{t("nav.register")}</Link>
        </div>
        <Button variant="outline" size="icon" className="grid size-10 shrink-0 place-items-center rounded-xl border-border lg:hidden" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close menu" : t("nav.menu")} aria-expanded={open}>
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>
      {open && (
        <nav className="border-t border-border bg-background px-4 pb-5 pt-3 lg:hidden" aria-label="Mobile navigation">
          <div className="mb-3"><LanguageSelect mobile /></div>
          {NAV.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t(item.label)}</Link>)}
          <Link to="/shortlist" onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t("nav.shortlist")}</Link>
          <Link to="/auth" search={{ next: "applications" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">Applications</Link>
          <Link to="/auth" search={{ next: "saved-jobs" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">Saved jobs</Link>
          <Link to="/auth" search={{ next: "my-vacancies" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">My vacancies</Link>
          <Link to="/auth" search={{ next: "interviews" }} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-semibold text-navy">{t("nav.interviews")}</Link>
          <Link to="/auth" onClick={() => setOpen(false)} className="mt-4 flex h-12 items-center justify-center rounded-xl border border-border font-bold text-navy">{t("nav.login")}</Link>
          <Link to="/register" onClick={() => setOpen(false)} className="mt-3 flex h-12 items-center justify-center rounded-xl bg-primary font-bold text-primary-foreground">{t("nav.register")}</Link>
        </nav>
      )}
    </header>
  );
}
