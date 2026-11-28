import { Link } from "@tanstack/react-router";
import { BadgeCheck, Briefcase, MapPin, Star } from "lucide-react";
import { AVAILABILITY_LABEL, ARRANGEMENT_LABEL, categoryLabel, type Worker } from "@/lib/workers";

export function initials(name: string) {
  return name.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();
}

export function WorkerCard({ worker }: { worker: Worker }) {
  const boosted = worker.listing !== "free";
  return (
    <Link
      to="/workers/$workerId"
      params={{ workerId: worker.id }}
      className="group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3.5">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary-soft text-lg font-bold text-accent-foreground">
          {initials(worker.name)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate font-bold text-navy">{worker.name}</h3>
            {worker.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="ID verified" />}
          </div>
          <p className="truncate text-sm font-medium text-primary">{categoryLabel(worker.category)}</p>
        </div>
      </div>
      {boosted && (
        <span className="mt-4 inline-flex w-fit items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-navy">
          <Star className="h-3 w-3 fill-gold text-gold" /> {worker.listing === "premium" ? "Premium" : "Featured"}
        </span>
      )}
      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{worker.intro}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{worker.suburb}, {worker.city}</span>
        <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{worker.experience} yrs</span>
      </div>
      <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
        <div>
          <p className="text-lg font-extrabold text-navy">${worker.salary}<span className="text-xs font-medium text-muted-foreground">/month</span></p>
          <p className="text-xs text-muted-foreground">{ARRANGEMENT_LABEL[worker.arrangement]}</p>
        </div>
        <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-navy">{AVAILABILITY_LABEL[worker.availability]}</span>
      </div>
    </Link>
  );
}
