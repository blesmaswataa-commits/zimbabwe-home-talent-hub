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
type SearchParams={q?:string;location?:string};
export const Route=createFileRoute("/search")({
 validateSearch:(search:Record<string,unknown>):SearchParams=>({...(typeof search.q==="string"?{q:search.q}:{}),...(typeof search.location==="string"?{location:search.location}:{})}),
 loader:({context})=>Promise.all([context.queryClient.ensureQueryData(marketplaceQuery),context.queryClient.ensureQueryData(publicJobPostsQuery)]),
 head:()=>meta("Search HomeStaff Zimbabwe","Search workers, jobs, property, accommodation, services and marketplace listings across Zimbabwe."),
 component:UniversalSearchPage,
});
function UniversalSearchPage(){
 const {q="",location=""}=Route.useSearch();
 const {data:marketplace}=useSuspenseQuery(marketplaceQuery);
 const {data:jobs}=useSuspenseQuery(publicJobPostsQuery);
 const loadListings=useServerFn(getApprovedServiceListings);
 const listingsQuery=useQuery({queryKey:["universal-search-listings"],queryFn:async()=>{
  const types=["property","accommodation","marketplace","home_service"] as const;
  const results=await Promise.all(types.map(listingType=>loadListings({data:{listingType}})));
  return results.flat();
 },staleTime:60_000});
 const term=q.trim().toLowerCase();
 const matches=useMemo(()=>{
  const includes=(value:string)=>!term||value.toLowerCase().includes(term);
  const inLocation=(city:string,suburb="")=>!location||[city,suburb].join(" ").toLowerCase().includes(location.toLowerCase());
  const workerResults=marketplace.workers.filter(worker=>includes([worker.name,worker.category,worker.city,worker.suburb,worker.intro].join(" "))&&inLocation(worker.city,worker.suburb))
   .map(worker=>({id:worker.id,title:worker.name,subtitle:[worker.category,worker.suburb,worker.city].filter(Boolean).join(" · "),kind:"Worker",href:"/workers" as const,icon:Users}));
  const jobResults=jobs.filter(job=>includes([job.title,job.category,job.city,job.suburb,job.description,job.requirements].join(" "))&&inLocation(job.city,job.suburb))
   .map(job=>({id:job.id,title:job.title,subtitle:[job.category,job.suburb,job.city].filter(Boolean).join(" · "),kind:"Job",href:"/jobs" as const,icon:BriefcaseBusiness}));
  const listingResults=(listingsQuery.data??[]).filter(listing=>includes([listing.title,listing.description,listing.city,listing.suburb,listing.listing_type,JSON.stringify(listing.details??{})].join(" "))&&inLocation(listing.city,listing.suburb))
   .map(listing=>{
    const routes={property:"/rentals",accommodation:"/accommodation",marketplace:"/marketplace",home_service:"/home-services"} as const;
    const icons={property:House,accommodation:BedDouble,marketplace:ShoppingBag,home_service:Wrench} as const;
    const labels={property:"Property",accommodation:"Accommodation",marketplace:"Buy & Sell",home_service:"Service"} as const;
    return {id:listing.id,title:listing.title,subtitle:[listing.suburb,listing.city].filter(Boolean).join(" · "),kind:labels[listing.listing_type],href:routes[listing.listing_type],icon:icons[listing.listing_type]};
   });
  return [...workerResults,...jobResults,...listingResults];
 },[marketplace.workers,jobs,listingsQuery.data,term,location]);
 const counts=matches.reduce<Record<string,number>>((all,item)=>({...all,[item.kind]:(all[item.kind]??0)+1}),{});
 return <main className="min-h-screen bg-background">
  <section className="border-b border-border bg-surface-muted"><div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
   <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">HomeStaff marketplace</p><h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">Search across HomeStaff</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Find workers, vacancies, property, places to stay, services and items for sale in one place.</p>
   <div className="mt-6"><SearchBar initialQuery={q} initialLocation={location}/></div>
  </div></section>
  <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
   <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-extrabold text-navy">{term?"Search results":"Recent marketplace listings"}</h2><p className="mt-1 text-sm text-muted-foreground">{listingsQuery.isLoading?"Loading marketplace listings…":`${matches.length} result(s) across HomeStaff`}</p></div>
   {Object.keys(counts).length>0&&<p className="text-xs text-muted-foreground">{Object.entries(counts).map(([kind,count])=>`${kind}: ${count}`).join(" · ")}</p>}</div>
   {listingsQuery.isError&&<p role="alert" className="mb-4 rounded-xl border border-destructive/30 p-4 text-sm text-destructive">Some marketplace listings could not be loaded. Worker and job results may still be available.</p>}
   {matches.length===0&&!listingsQuery.isLoading?<EmptyState icon={Search} title="No matching results yet"><p>Try a different search term or location, or explore the marketplace categories.</p><Link to="/explore" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-primary">Explore categories <ArrowRight className="size-4"/></Link></EmptyState>:<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {matches.map(item=><article key={item.kind+item.id} className="rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:shadow-card"><div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary"><item.icon className="size-5"/></span><div className="min-w-0"><p className="text-[11px] font-extrabold uppercase tracking-wide text-primary">{item.kind}</p><h3 className="mt-1 font-bold text-navy">{item.title}</h3><p className="mt-1 text-xs text-muted-foreground">{item.subtitle}</p></div></div><Link to={item.href} className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">View category <ArrowRight className="size-4"/></Link></article>)}
   </div>}
   <div className="mt-8 rounded-2xl border border-border bg-surface-muted p-5"><p className="text-sm font-bold text-navy">Browse by category</p><div className="mt-3 flex flex-wrap gap-2">{[{label:"Workers",href:"/workers"},{label:"Jobs",href:"/jobs"},{label:"Property",href:"/rentals"},{label:"Accommodation",href:"/accommodation"},{label:"Buy & Sell",href:"/marketplace"},{label:"Home Services",href:"/home-services"}].map(item=><Link key={item.label} to={item.href} className="rounded-full border border-border bg-card px-3 py-2 text-xs font-semibold text-navy">{item.label}</Link>)}</div></div>
  </section>
 </main>;
}
