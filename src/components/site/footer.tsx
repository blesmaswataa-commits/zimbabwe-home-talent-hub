import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Mail, MessageCircle, Facebook } from "lucide-react";
import { LogoMark } from "./logo";
import { useLanguage } from "@/lib/language";

export function SiteFooter() {
  const { t } = useLanguage();
  return (
    <footer className="relative overflow-hidden border-t-4 border-gold bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1.2fr] md:py-20 lg:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark />
            <span className="text-lg font-extrabold tracking-tight">HomeStaff Zimbabwe</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-navy-foreground/70">
            {t("footer.tagline")}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-gold"><span className="size-1.5 rounded-full bg-gold" /> {t("footer.built")}</span>
        </div>
        <div>
          <h2 className="text-sm font-bold">{t("footer.explore")}</h2>
          <ul className="mt-5 space-y-3.5 text-sm text-navy-foreground/70">
            <li><Link to="/workers" className="transition hover:text-navy-foreground">Workers</Link></li>
            <li><Link to="/jobs" className="transition hover:text-navy-foreground">Jobs</Link></li>
            <li><Link to="/rentals" className="transition hover:text-navy-foreground">Property</Link></li>
            <li><Link to="/accommodation" className="transition hover:text-navy-foreground">Accommodation</Link></li>
            <li><Link to="/marketplace" className="transition hover:text-navy-foreground">Buy & Sell</Link></li>
            <li><Link to="/home-services" className="transition hover:text-navy-foreground">Home Services</Link></li>
            <li><Link to="/explore" className="transition hover:text-navy-foreground">Explore all</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">{t("footer.homeStaff")}</h2>
          <ul className="mt-4 space-y-3 text-sm text-navy-foreground/70">
            <li><Link to="/how-it-works" className="transition hover:text-navy-foreground">How it works</Link></li>
            <li><Link to="/pricing" className="transition hover:text-navy-foreground">Pricing</Link></li>
            <li><Link to="/about" className="transition hover:text-navy-foreground">{t("footer.about")}</Link></li>
            <li><Link to="/contact" className="transition hover:text-navy-foreground">{t("footer.contact")}</Link></li>
            <li><Link to="/privacy" className="transition hover:text-navy-foreground">{t("footer.privacy")}</Link></li>
            <li><Link to="/terms" className="transition hover:text-navy-foreground">{t("footer.terms")}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold">{t("footer.support")}</h2>
          <p className="mt-4 text-sm leading-6 text-navy-foreground/70">{t("footer.supportText")}</p>
          <div className="mt-4 space-y-3 text-sm">
            <a href="https://wa.me/263777831863" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-navy-foreground transition hover:text-gold"><MessageCircle className="size-4 text-gold" /> {t("footer.whatsapp")} <ArrowUpRight className="size-3.5" /></a>
            <a href="https://www.facebook.com/profile.php?id=61597445427932" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold text-navy-foreground transition hover:text-gold"><Facebook className="size-4 text-gold" /> Follow us on Facebook <ArrowUpRight className="size-3.5" /></a>
            <a href="mailto:homestaff@homestaffzimbabwe.co.zw" className="flex items-center gap-2 break-all text-navy-foreground/70 transition hover:text-navy-foreground"><Mail className="size-4 shrink-0 text-gold" /> homestaff@homestaffzimbabwe.co.zw</a>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-navy-foreground/55 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 HomeStaff Zimbabwe. {t("footer.rights")}</p>
          <p>Stay safe: check identity, references, ownership, prices and agreements before committing.</p>
        </div>
      </div>
    </footer>
  );
}
