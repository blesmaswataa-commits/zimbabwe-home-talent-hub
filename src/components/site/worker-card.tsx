import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, Bookmark, Briefcase, MapPin, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useShortlist } from "@/lib/shortlist";
import { AVAILABILITY_LABEL, ARRANGEMENT_LABEL, categoryLabel, type Worker } from "@/lib/workers";

export function initials(name: string) {
  return name.split(" ").map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase();
}

export function WorkerCard({ worker, motion = false, green = true }: { worker: Worker; motion?: boolean; green?: boolean }) {
  const { ids, toggle } = useShortlist();
  const saved = ids.includes(worker.id);

  return (
    <article className={`group flex h-full flex-col overflow-hidden rounded-3xl border shadow-card transition-[border-color,box-shadow] duration-200 hover:shadow-lg focus-within:border-primary/50 ${green ? "border-emerald-800 bg-emerald-700 hover:border-emerald-900" : "border-border/90 bg-card hover:border-primary/45"} ${motion ? "live-card" : ""}`}>
      <div className="flex flex-1 flex-col p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          {worker.isShowcase ? (
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary-soft text-xl font-extrabold text-primary ring-4 ring-primary-soft/50">{initials(worker.name)}</span>
              <span className="min-w-0"><span className={`block break-words text-base font-extrabold ${green ? "text-white" : "text-navy"}`}>{worker.name}</span><span className={`mt-1 block text-sm font-semibold ${green ? "text-emerald-100" : "text-primary"}`}>{categoryLabel(worker.category)}</span></span>
            </div>
          ) : (
            <Link to="/workers/$workerId" params={{ workerId: worker.id }} className="flex min-w-0 items-center gap-3.5">
              {worker.photoUrl ? <img src={worker.photoUrl} alt={worker.name} loading="lazy" className="size-16 shrink-0 rounded-2xl object-cover ring-2 ring-primary-soft" /> : <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary-soft text-xl font-extrabold text-primary ring-4 ring-primary-soft/50">{initials(worker.name)}</span>}
              <span className="min-w-0"><span className={`block break-words text-base font-extrabold transition ${green ? "text-white group-hover:text-emerald-100" : "text-navy group-hover:text-primary"}`}>{worker.name}</span><span className={`mt-1 block text-sm font-semibold ${green ? "text-emerald-100" : "text-primary"}`}>{categoryLabel(worker.category)}</span></span>
            </Link>
          )}
          {worker.isShowcase && <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-extrabold uppercase text-amber-900">Launch showcase</span>}
          {worker.listing !== "free" && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-navy">
              <Star className="size-3 fill-gold text-gold" aria-hidden="true" />{worker.listing === "premium" ? "Premium" : "Featured"}
            </span>
          )}
        </div>

        <div className={`mt-5 flex flex-wrap gap-x-4 gap-y-2 text-xs ${green ? "text-emerald-100" : "text-muted-foreground"}`}>
          <span className="inline-flex items-center gap-1.5"><MapPin className={`size-3.5 ${green ? "text-emerald-100" : "text-primary"}`} aria-hidden="true" />{worker.suburb}, {worker.city}</span>
          {worker.age !== null && <span className="inline-flex items-center gap-1.5">{worker.age} years old</span>}<span className="inline-flex items-center gap-1.5"><Briefcase className={`size-3.5 ${green ? "text-emerald-100" : "text-primary"}`} aria-hidden="true" />{worker.experience} {worker.experience === 1 ? "year" : "years"} experience</span>
        </div>
        <p className={`mt-4 line-clamp-3 text-sm leading-6 ${green ? "text-emerald-50" : "text-muted-foreground"}`}>{worker.intro}</p>

        <div className="mt-auto pt-5">
          <div className={`flex flex-wrap items-end justify-between gap-3 border-t ${green ? "border-emerald-500" : "border-border"} pt-4`}>
            <div>
              <p className={`text-xl font-extrabold tracking-tight ${green ? "text-white" : "text-navy"}`}>${worker.salary}<span className={`text-xs font-medium ${green ? "text-emerald-100" : "text-muted-foreground"}`}> / month</span></p>
              <p className={`mt-1 text-xs ${green ? "text-emerald-100" : "text-muted-foreground"}`}>{ARRANGEMENT_LABEL[worker.arrangement]}</p>
            </div>
            <span className={`rounded-full ${green ? "bg-white/15 text-white" : "bg-primary-soft text-primary"} px-2.5 py-1.5 text-xs font-bold`}>{AVAILABILITY_LABEL[worker.availability]}</span>
          </div>
        </div>
      </div>
      <div className={`flex items-center justify-between gap-2 border-t ${green ? "border-emerald-600 bg-emerald-800" : "border-border/80 bg-surface-muted"} px-4 py-3`}>
        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${green ? "text-emerald-100" : "text-muted-foreground"}`}>
          {worker.isShowcase ? <ShieldCheck className="size-3.5 text-amber-700" /> : worker.verified ? <BadgeCheck className="size-3.5 text-primary" /> : <ShieldCheck className="size-3.5 text-primary" />}
          {worker.isShowcase ? "Illustrative advert — not a real profile" : worker.verified ? "Identity checked" : "Profile reviewed"}
        </span>
        {!worker.isShowcase && <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={() => toggle(worker.id)} aria-pressed={saved} aria-label="Toggle shortlist" className={`px-2 text-xs ${green ? "text-white hover:bg-white/15 hover:text-white" : ""}`}>
            <Bookmark className={saved ? (green ? "fill-white text-white" : "fill-primary text-primary") : ""} />
            <span className="hidden sm:inline">{saved ? "Saved" : "Shortlist"}</span>
          </Button>
          <Link to="/workers/$workerId" params={{ workerId: worker.id }} className={`inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold ${green ? "text-white hover:bg-white/15" : "text-primary hover:bg-primary-soft"} transition`}>View Profile <ArrowUpRight className="size-3.5" aria-hidden="true" /></Link>
        </div>}
      </div>
    </article>
  );
}
