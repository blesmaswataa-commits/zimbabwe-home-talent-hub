import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BedDouble, BriefcaseBusiness, Building2, House, MapPin, Search, ShieldCheck, ShoppingBag, Sparkles, Wrench } from "lucide-react";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/explore")({
  head: () => meta("Explore HomeStaff Zimbabwe", "Find homes to rent, accommodation, domestic workers, household products and home services across Zimbabwe."),
  component: ExplorePage,
});

const sections = [
  { id: "rentals", href: "/rentals", title: "Buy, sell or rent property", description: "Find houses, flats, residential stands, farms and commercial properties.", detail: "Search property for sale, rent or lease across Zimbabwe.", icon: House, tag: "Real estate", action: "Explore properties" },
  { id: "stays", href: "/accommodation", title: "Book a hotel or lodge", description: "Discover hotels, lodges and guesthouses for short stays.", detail: "Compare locations, room types, facilities and nightly rates.", icon: BedDouble, tag: "Short stays", action: "Explore accommodation" },
  { id: "marketplace", href: "/marketplace", title: "Buy and sell", description: "Find useful items for your home or advertise things you want to sell.", detail: "Furniture, appliances, electronics, kitchenware and more.", icon: ShoppingBag, tag: "Marketplace", action: "Explore products" },
  { id: "services", href: "/home-services", title: "Find home services", description: "Connect with people offering practical home and property services.", detail: "Cleaning, laundry, gardening, plumbing, electrical work and repairs.", icon: Wrench, tag: "Home services", action: "Explore services" },
];

function ExplorePage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0 opacity-15" aria-hidden="true"><div className="absolute -right-20 -top-24 size-96 rounded-full border-[40px] border-gold" /><div className="absolute -bottom-40 left-1/4 size-96 rounded-full border-[28px] border-gold" /></div>
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-background/10 px-3 py-1.5 text-xs font-bold text-gold"><Sparkles className="size-4" /> One platform, more ways to find what you need</span>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">Explore HomeStaff Zimbabwe</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-primary-foreground/85 sm:text-lg">Buy, sell or rent property, find a place to stay, hire trusted home talent, shop for household items or find a home-service professional.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#discover" className="inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep"><Search className="size-4" /> Explore services</a>
            <Link to="/workers" className="inline-flex h-12 items-center gap-2 rounded-xl border border-primary-foreground/40 px-5 text-sm font-bold text-primary-foreground">Find home staff <ArrowRight className="size-4" /></Link>
          </div>
        </div>
      </section>

      <section id="discover" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Discover HomeStaff</p><h2 className="mt-2 text-3xl font-extrabold text-navy">What are you looking for?</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Choose a section to explore approved listings, or publish your own property, accommodation, product or service listing.</p></div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {sections.map((item) => <article id={item.id} key={item.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-card">
            <div className="flex items-start justify-between gap-4 p-5 sm:p-6">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><item.icon className="size-6" /></div>
              <span className="rounded-full bg-gold-soft px-3 py-1 text-[11px] font-bold text-navy">{item.tag}</span>
            </div>
            <div className="px-5 pb-6 sm:px-6">
              <h3 className="text-xl font-extrabold text-navy">{item.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description}</p>
              <p className="mt-3 text-xs font-semibold text-muted-foreground">{item.detail}</p>
              <div className="mt-5 rounded-xl border border-dashed border-border bg-surface-muted p-4">
                <p className="text-sm font-bold text-navy">Browse approved listings</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Approved listings are displayed here. Owners and providers can submit new listings for review.</p>
              </div>
              <Link to={item.href} className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline"> {item.action} <ArrowRight className="size-4" /></Link>
            </div>
          </article>)}
        </div>
      </section>

      <section className="border-y border-border bg-surface-muted">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 md:items-center md:py-14 lg:px-8">
          <div><p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">HomeStaff jobs & property professionals</p><h2 className="mt-2 text-2xl font-extrabold text-navy">Find trusted household workers</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">Browse approved profiles for domestic workers, estate agents, letting agents, property managers, surveyors, developers and other home professionals.</p><div className="mt-5 flex flex-wrap gap-3"><Link to="/workers" className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">Browse professionals <ArrowRight className="size-4" /></Link><Link to="/jobs" className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-bold text-navy">View vacancies</Link></div></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-card p-4"><BriefcaseBusiness className="size-6 text-primary" /><p className="mt-3 text-sm font-extrabold text-navy">For employers</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Find workers and manage hiring.</p></div>
            <div className="rounded-2xl border border-border bg-card p-4"><ShieldCheck className="size-6 text-primary" /><p className="mt-3 text-sm font-extrabold text-navy">Reviewed profiles</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Public profiles are reviewed before publication.</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="rounded-3xl bg-navy p-7 text-white md:flex md:items-center md:justify-between md:gap-8 md:p-10">
          <div><div className="flex items-center gap-2 text-gold"><Building2 className="size-5" /><span className="text-xs font-extrabold uppercase tracking-[0.16em]">Property owners, estate agents, hotels and sellers</span></div><h2 className="mt-3 text-2xl font-extrabold">Want to list something on HomeStaff?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-white/75">Create your listing directly. Add photos and details, then track it while HomeStaff reviews it before publication.</p></div>
          <Link to="/list" className="mt-6 inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-gold px-5 text-sm font-extrabold text-forest-deep md:mt-0">Create a listing <ArrowRight className="size-4" /></Link>
        </div>
        <p className="mt-5 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" /> Starting in Zimbabwe. Always verify property ownership, accommodation terms, seller identity and service-provider details before making payments or agreements.</p>
      </section>
    </main>
  );
}
