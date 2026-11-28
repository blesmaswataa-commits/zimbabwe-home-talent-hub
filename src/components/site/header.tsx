import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "./logo";

const NAV = [
  { to: "/workers", label: "Find Workers" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/pricing", label: "For Workers" },
  { to: "/shortlist", label: "Shortlist" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
          <LogoMark />
          <span className="truncate text-base font-extrabold tracking-tight text-navy">
            HomeStaff<span className="text-primary"> Zimbabwe</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 md:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm font-medium text-muted-foreground hover:text-navy" activeProps={{ className: "text-navy" }}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden md:block">
          <Link to="/register" className="inline-flex h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            Register as a Worker
          </Link>
        </div>
        <Button variant="outline" size="icon" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border md:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? "Close menu" : "Open menu"}>
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>
      {open && (
        <nav className="border-t border-border bg-background px-4 pb-5 pt-2 md:hidden">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="block border-b border-border py-3.5 text-base font-medium text-navy">
              {n.label}
            </Link>
          ))}
          <Link to="/register" onClick={() => setOpen(false)} className="mt-4 flex h-12 items-center justify-center rounded-lg bg-primary font-semibold text-primary-foreground">
            Register as a Worker
          </Link>
        </nav>
      )}
    </header>
  );
}
