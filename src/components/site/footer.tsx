import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1.2fr] md:py-16 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-lg font-extrabold tracking-tight">HomeStaff Zimbabwe</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-navy-foreground/70">
            Find trusted household workers. Find your next employer. Connecting families and domestic workers across Zimbabwe.
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-gold"><span className="size-1.5 rounded-full bg-gold" /> Built for Zimbabwean homes</span>
        </div>
        <div>
          <h2 className="text-sm font-bold">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-foreground/70">
            <li><Link to="/workers" className="transition hover:text-navy-foreground">Find a Worker</Link></li>
            <li><Link to="/jobs" className="transition hover:text-navy-foreground">Find a Job</Link></li>
            <li><Link to="/how-it-works" className="transition hover:text-navy-foreground">How it works</Link></li>
            <li><Link to="/pricing" className="transition hover:text-navy-foreground">Worker listings</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">HomeStaff</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-foreground/70">
            <li><Link to="/about" className="transition hover:text-navy-foreground">About us</Link></li>
            <li><Link to="/contact" className="transition hover:text-navy-foreground">Contact</Link></li>
            <li><Link to="/privacy" className="transition hover:text-navy-foreground">Privacy Policy</Link></li>
            <li><Link to="/terms" className="transition hover:text-navy-foreground">Terms</Link></li>
            <li><Link to="/admin" className="transition hover:text-navy-foreground">Admin sign-in</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">Talk to our team</h2>
          <p className="mt-4 text-sm leading-6 text-navy-foreground/70">Need help hiring or creating your profile? We are here to help.</p>
          <div className="mt-4 space-y-3 text-sm">
            <a href="https://wa.me/263777831863" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-navy-foreground transition hover:text-gold"><MessageCircle className="size-4 text-gold" /> WhatsApp support <ArrowUpRight className="size-3.5" /></a>
            <a href="mailto:Blemassi5@gmail.com" className="flex items-center gap-2 break-all text-navy-foreground/70 transition hover:text-navy-foreground"><Mail className="size-4 shrink-0 text-gold" /> Blemassi5@gmail.com</a>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-navy-foreground/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 HomeStaff Zimbabwe. All rights reserved.</p>
          <p>Profiles are reviewed before publication. Always check references before hiring.</p>
        </div>
      </div>
    </footer>
  );
}
