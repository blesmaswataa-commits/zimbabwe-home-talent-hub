import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo } from "react";
import { ArrowRight, BedDouble, BriefcaseBusiness, House, Search, ShoppingBag, Users, Wrench } from "lucide-react";
import { SearchBar } from "@/components/site/search-bar";
import { EmptyState } from "@/components/site/empty-state";
import { meta } from "@/components/site/page";
import { marketplaceQuery, publicJobPostsQuery } from "@/lib/marketplace.queries";
import { getApprovedServiceListings } from "@/lib/service-listings.functions";

type SearchParams = { q?: string; location?: string };
type CategoryHref = "/rentals" | "/accommodation" | "/marketplace" | "/home-services";
type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  kind: "Worker" | "Job" | "Property" | "Accommodation" | "Buy & Sell" | "Home Service";
  categoryHref: "/workers" | "/jobs" | CategoryHref;
  icon: typeof Users;
  isShowcase?: boolean;
};

const RESULT_GROUPS = [
  { kind: "Worker", title: "Workers", description: "Approved household worker profiles", icon: Users },
  { kind: "Job", title: "Jobs", description: "Current vacancies and opportunities", icon: BriefcaseBusiness },
  { kind: "Property", title: "Property", description: "Houses, stands and other property listings", icon: House },
  { kind: "Accommodation", title: "Accommodation", description: "Places to stay across Zimbabwe", icon: BedDouble },
  { kind: "Buy & Sell", title: "Buy & Sell", description: "Items advertised on the marketplace", icon: ShoppingBag },
  { kind: "Home Service", title: "Home Services", description: "Local service providers and professionals", icon: Wrench },
] as const;

export const Route = createFileRoute("/search")({
  validateSearch: (search: Record<string, unknown>): SearchParams => ({
    ...(typeof search["q"] === "string" ? { q: search["q"] } : {}),
    ...(typeof search["location"] === "string" ? { location: search["location"] } : {}),
  }),
  loader: ({ context }) => Promise.all([
    context.queryClient.ensureQueryData(marketplaceQuery),
    context.queryClient.ensureQueryData(publicJobPostsQuery),
  ]),
  head: () => meta("Search HomeStaff Zimbabwe", "Search workers, jobs, property, accommodation, services and marketplace listings across Zimbabwe."),
  component: UniversalSearchPage,
});

function UniversalSearchPage() {
  const { q = "", location = "" } = Route.useSearch();
  const { data: marketplace } = useSuspenseQuery(marketplaceQuery);
  const { data: jobs } = useSuspenseQuery(publicJobPostsQuery);
  const loadListings = useServerFn(getApprovedServiceListings);
  const listingsQuery = useQuery({
    queryKey: ["universal-search-listings"],
    queryFn: async () => {
      const types = ["property", "accommodation", "marketplace", "home_service"] as const;
      const results = await Promise.all(types.map((listingType) => loadListings({ data: { listingType } })));
      return results.flat();
    },
    staleTime: 60_000,
  });

  const term = q.trim().toLowerCase();
  const matches = useMemo<SearchResult[]>(() => {
    const includes = (value: string) => !term || value.toLowerCase().includes(term);
    const inLocation = (city: string, suburb = "") =>
      !location || [city, suburb].join(" ").toLowerCase().includes(location.toLowerCase());

    const workerResults: SearchResult[] = marketplace.workers
      .filter((worker) => includes([worker.name, worker.category, worker.city, worker.suburb, worker.intro].join(" ")) && inLocation(worker.city, worker.suburb))
      .map((worker) => ({
        id: worker.id,
        title: worker.name,
        subtitle: [worker.category, worker.suburb, worker.city].filter(Boolean).join(" · "),
        kind: "Worker",
        categoryHref: "/workers",
        icon: Users,
        isShowcase: Boolean(worker.isShowcase),
      }));

    const jobResults: SearchResult[] = jobs
      .filter((job) => includes([job.title, job.category, job.city, job.suburb, job.description, job.requirements].join(" ")) && inLocation(job.city, job.suburb))
      .map((job) => ({
        id: job.id,
        title: job.title,
        subtitle: [job.category, job.suburb, job.city].filter(Boolean).join(" · "),
        kind: "Job",
        categoryHref: "/jobs",
        icon: BriefcaseBusiness,
      }));

    const listingResults: SearchResult[] = (listingsQuery.data ?? [])
      .filter((listing) => includes([listing.title, listing.description, listing.city, listing.suburb, listing.listing_type, JSON.stringify(listing.details ?? {})].join(" ")) && inLocation(listing.city, listing.suburb ?? undefined))
      .map((listing): SearchResult | null => {
        const categories: Record<string, { kind: SearchResult["kind"]; href: CategoryHref; icon: typeof Users }> = {
          property: { kind: "Property", href: "/rentals", icon: House },
          accommodation: { kind: "Accommodation", href: "/accommodation", icon: BedDouble },
          marketplace: { kind: "Buy & Sell", href: "/marketplace", icon: ShoppingBag },
          home_service: { kind: "Home Service", href: "/home-services", icon: Wrench },
        };
        const category = categories[listing.listing_type];
        if (!category) return null;
        return {
          id: listing.id,
          title: listing.title,
          subtitle: [listing.suburb, listing.city].filter(Boolean).join(" · "),
          kind: category.kind,
          categoryHref: category.href,
          icon: category.icon,
        };
      }).filter((item): item is SearchResult => item !== null);

    return [...workerResults, ...jobResults, ...listingResults];
  }, [marketplace.workers, jobs, listingsQuery.data, term, location]);

  const grouped = useMemo(
    () => RESULT_GROUPS.map((group) => ({ ...group, items: matches.filter((item) => item.kind === group.kind) })).filter((group) => group.items.length > 0),
    [matches],
  );

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border bg-surface-muted">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">HomeStaff marketplace</p>
          <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">Search across HomeStaff</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Find workers, vacancies, property, places to stay, services and items for sale in one place.</p>
          <div className="mt-6"><SearchBar initialQuery={q} initialLocation={location} /></div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-xl font-extrabold text-navy">{term ? "Search results" : "Available across HomeStaff"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {listingsQuery.isLoading ? "Loading marketplace listings…" : `${matches.length} result(s) across ${grouped.length} categor${grouped.length === 1 ? "y" : "ies"}`}
          </p>
        </div>

        {listingsQuery.isError && (
          <p role="alert" className="mb-4 rounded-xl border border-destructive/30 p-4 text-sm text-destructive">
            Some marketplace listings could not be loaded. Worker and job results may still be available.
          </p>
        )}

        {grouped.length === 0 && !listingsQuery.isLoading ? (
          <EmptyState icon={Search} title="No matching results yet">
            <p>Try a different search term or location, or explore the marketplace categories.</p>
            <Link to="/explore" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Explore categories <ArrowRight className="size-4" /></Link>
          </EmptyState>
        ) : (
          <div className="space-y-10">
            {grouped.map((group) => (
              <section key={group.kind} aria-labelledby={`results-${group.kind.replaceAll(" ", "-")}`}>
                <div className="mb-4 flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary"><group.icon className="size-5" /></span>
                  <div>
                    <h3 id={`results-${group.kind.replaceAll(" ", "-")}`} className="text-lg font-extrabold text-navy">{group.title} <span className="text-sm font-semibold text-muted-foreground">({group.items.length})</span></h3>
                    <p className="text-xs text-muted-foreground">{group.description}</p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.items.map((item) => (
                    <article key={item.kind + item.id} className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:shadow-card">
                      <div className="flex items-start gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><item.icon className="size-5" /></span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-extrabold uppercase tracking-wide text-primary">{item.kind}</p>
                          <h4 className="mt-1 font-bold text-navy">{item.title}</h4>
                          <p className="mt-1 text-xs text-muted-foreground">{item.subtitle}</p>
                        </div>
                      </div>
                      {item.kind === "Worker" ? (
                        item.isShowcase ? <span className="mt-4 inline-flex text-xs font-bold text-amber-800">Launch showcase — not a real profile</span> : <Link to="/workers/$workerId" params={{ workerId: item.id }} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">View profile <ArrowRight className="size-4" /></Link>
                      ) : item.kind === "Job" ? (
                        item.isShowcase ? <span className="mt-4 inline-flex text-xs font-bold text-amber-800">Launch showcase — applications disabled</span> : <Link to="/vacancy" search={{ jobId: item.id, intent: undefined }} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">View vacancy <ArrowRight className="size-4" /></Link>
                      ) : (
                        <Link to={item.categoryHref} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">Browse category <ArrowRight className="size-4" /></Link>
                      )}
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-2xl border border-border bg-surface-muted p-5">
          <p className="text-sm font-bold text-navy">Browse by category</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              { label: "Workers", href: "/workers" },
              { label: "Jobs", href: "/jobs" },
              { label: "Property", href: "/rentals" },
              { label: "Accommodation", href: "/accommodation" },
              { label: "Buy & Sell", href: "/marketplace" },
              { label: "Home Services", href: "/home-services" },
            ].map((item) => <Link key={item.label} to={item.href} className="rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-navy">{item.label}</Link>)}
          </div>
        </div>
      </section>
    </main>
  );
}
