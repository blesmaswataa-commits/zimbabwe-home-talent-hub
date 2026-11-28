import { Link } from "@tanstack/react-router";
import { LogoMark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-lg font-extrabold">HomeStaff Zimbabwe</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-navy-foreground/70">
            Find trusted household workers. Find your next employer. Connecting families and domestic workers across Zimbabwe.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Company</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-foreground/70">
            <li><Link to="/about" className="hover:text-navy-foreground">About</Link></li>
            <li><Link to="/contact" className="hover:text-navy-foreground">Contact</Link></li>
            <li><Link to="/how-it-works" className="hover:text-navy-foreground">How it works</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Legal</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-navy-foreground/70">
            <li><Link to="/privacy" className="hover:text-navy-foreground">Privacy Policy</Link></li>
            <li><Link to="/terms" className="hover:text-navy-foreground">Terms</Link></li>
            <li><Link to="/admin" className="hover:text-navy-foreground">Admin</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-navy-foreground/60">© 2026 HomeStaff Zimbabwe. All rights reserved.</p>
      </div>
    </footer>
  );
}
