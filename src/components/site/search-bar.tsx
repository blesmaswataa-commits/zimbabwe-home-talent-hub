import { useNavigate } from "@tanstack/react-router";
import { MapPin, Search, Users } from "lucide-react";
import { useState } from "react";
import { CATEGORIES, LOCATIONS } from "@/lib/workers";

export function SearchBar({ initialCategory = "", initialLocation = "" }: { initialCategory?: string; initialLocation?: string }) {
  const navigate = useNavigate();
  const [category, setCategory] = useState(initialCategory);
  const [location, setLocation] = useState(initialLocation);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        navigate({ to: "/workers", search: { ...(category && { category }), ...(location && { location }) } });
      }}
      className="grid gap-2 rounded-2xl border border-border bg-card p-2 shadow-card md:grid-cols-[1fr_1fr_auto]"
    >
      <label className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-muted">
        <Users className="h-5 w-5 shrink-0 text-primary" />
        <span className="sr-only">Job category</span>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-transparent text-sm font-medium text-navy outline-hidden">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2.5 rounded-xl border-t border-border px-3 py-2.5 hover:bg-muted md:border-l md:border-t-0">
        <MapPin className="h-5 w-5 shrink-0 text-primary" />
        <span className="sr-only">Location</span>
        <select value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-transparent text-sm font-medium text-navy outline-hidden">
          <option value="">All of Zimbabwe</option>
          {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </label>
      <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">
        <Search className="h-4 w-4" /> Search
      </button>
    </form>
  );
}
