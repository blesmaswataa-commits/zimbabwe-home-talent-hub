import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { PageHeader, meta } from "@/components/site/page";

export const Route = createFileRoute("/pricing")({
  head: () => meta("Listing options for workers — HomeStaff Zimbabwe", "List your profile for free or boost it to the top of search results."),
  component: Pricing,
});

const PLANS = [
  { name: "Free listing", price: "Free", desc: "Your profile appears in search after approval.", perks: ["Reviewed public profile", "Appear in search results", "Employers can contact you"] },
  { name: "7-day featured boost", price: "Paid", desc: "Show up above free profiles for 7 days.", perks: ["Everything in Free", "Featured badge", "Shown above free listings"], highlight: true },
  { name: "30-day premium boost", price: "Paid", desc: "Top placement and homepage spotlight for 30 days.", perks: ["Everything in Featured", "Premium badge", "Top of search & homepage"] },
];

function Pricing() {
  return (
    <>
      <PageHeader eyebrow="For workers" title="Get seen by more families">Boosts activate only after your payment is confirmed by our team.</PageHeader>
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-12 md:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.name} className={`rounded-2xl border p-6 ${p.highlight ? "border-primary shadow-card" : "border-border"}`}>
            <h2 className="font-bold text-navy">{p.name}</h2>
            <p className="mt-2 text-3xl font-extrabold text-navy">{p.price}</p>
            <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
            <ul className="mt-5 space-y-2 text-sm text-navy">
              {p.perks.map((k) => <li key={k} className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" />{k}</li>)}
            </ul>
            <Link to="/register" className={`mt-6 flex h-11 items-center justify-center rounded-lg font-semibold ${p.highlight ? "bg-primary text-primary-foreground" : "border border-border text-navy"}`}>Get started</Link>
          </div>
        ))}
      </div>
    </>
  );
}
