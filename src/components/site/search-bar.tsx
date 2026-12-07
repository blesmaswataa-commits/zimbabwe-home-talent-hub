import { useNavigate } from "@tanstack/react-router";
import { MapPin, Search, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { CATEGORIES, LOCATIONS } from "@/lib/workers";

export function SearchBar({ initialCategory = "", initialLocation = "" }: { initialCategory?: string | undefined; initialLocation?: string | undefined }) {
  const navigate = useNavigate();
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState(initialLocation);

  useEffect(() => setCategory(initialCategory), [initialCategory]);
  useEffect(() => setLocation(initialLocation), [initialLocation]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        navigate({ to: "/workers", search: { ...(category && { category }), ...(location && { location }) } });
      }}
      className="grid gap-2 rounded-2xl border border-border bg-card p-2 shadow-card md:grid-cols-[1fr_1fr_auto]"
      aria-label="Search worker profiles"
    >
      <label className="flex min-h-14 items-center gap-3 rounded-xl px-3 py-2 transition-colors focus-within:bg-primary-soft/60 hover:bg-muted">
        <Users className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Household role</span>
          <span className="sr-only">Job category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-semibold text-navy outline-hidden">
            <option value="">All categories</option>
            {CATEGORIES.filter((item) => item.group === "Household care" || item.group === "Household operations").map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        </span>
      </label>
      <label className="flex min-h-14 items-center gap-3 rounded-xl border-t border-border px-3 py-2 transition-colors focus-within:bg-primary-soft/60 hover:bg-muted md:border-l md:border-t-0">
        <MapPin className="size-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Near</span>
          <span className="sr-only">Location</span>
          <select value={location} onChange={(event) => setLocation(event.target.value)} className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-semibold text-navy outline-hidden">
            <option value="">All of Zimbabwe</option>
            {LOCATIONS.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </span>
      </label>
      <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 md:h-14">
        <Search className="size-4" aria-hidden="true" /> Search workers
      </button>
    </form>
  );
}
