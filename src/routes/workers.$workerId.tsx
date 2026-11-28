import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, BadgeCheck, Briefcase, CalendarCheck, Flag, Home, MapPin, MessageCircle } from "lucide-react";
import { initials } from "@/components/site/worker-card";
import { AVAILABILITY_LABEL, ARRANGEMENT_LABEL, categoryLabel, SAMPLE_WORKERS } from "@/lib/workers";

export const Route = createFileRoute("/workers/$workerId")({
  loader: ({ params }) => {
    const worker = SAMPLE_WORKERS.find((w) => w.id === params.workerId);
    if (!worker) throw notFound();
    return { worker };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.worker.name} — ${categoryLabel(loaderData.worker.category)} in ${loaderData.worker.city} | HomeStaff Zimbabwe` : "Worker profile | HomeStaff Zimbabwe";
    const d = loaderData?.worker.intro ?? "Household worker profile on HomeStaff Zimbabwe.";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }, { property: "og:type", content: "profile" }, { name: "twitter:card", content: "summary" }] };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-xl font-bold text-navy">Profile not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">This profile may have been removed.</p>
      <Link to="/workers" className="mt-6 inline-block font-semibold text-primary">Back to workers</Link>
    </div>
  ),
  errorComponent: () => <p className="p-10 text-center">Could not load this profile.</p>,
  component: WorkerProfile,
});

function WorkerProfile() {
  const { worker } = Route.useLoaderData();
  const facts = [
    { icon: Briefcase, label: "Experience", value: `${worker.experience} years` },
    { icon: Home, label: "Arrangement", value: ARRANGEMENT_LABEL[worker.arrangement] },
    { icon: CalendarCheck, label: "Availability", value: AVAILABILITY_LABEL[worker.availability] },
    { icon: MapPin, label: "Location", value: `${worker.suburb}, ${worker.city}` },
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 md:py-12">
      <Link to="/workers" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-navy"><ArrowLeft className="h-4 w-4" /> All workers</Link>
      <div className="mt-5 rounded-3xl border border-border p-6 shadow-card md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-primary-soft text-3xl font-bold text-accent-foreground">{initials(worker.name)}</div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-2xl font-extrabold text-navy md:text-3xl">{worker.name}</h1>
              {worker.verified && <BadgeCheck className="h-6 w-6 shrink-0 text-primary" aria-label="ID verified" />}
            </div>
            <p className="font-semibold text-primary">{categoryLabel(worker.category)}</p>
            <p className="mt-1 text-2xl font-extrabold text-navy">${worker.salary}<span className="text-sm font-medium text-muted-foreground"> /month expected</span></p>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="rounded-xl bg-secondary p-3.5">
              <f.icon className="h-4 w-4 text-primary" />
              <p className="mt-2 text-xs text-muted-foreground">{f.label}</p>
              <p className="text-sm font-semibold text-navy">{f.value}</p>
            </div>
          ))}
        </div>
        <h2 className="mt-8 font-bold text-navy">About me</h2>
        <p className="mt-2 text-muted-foreground">{worker.intro}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <button disabled className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-primary-foreground opacity-60">
            <MessageCircle className="h-4 w-4" /> Contact on WhatsApp
          </button>
          <button disabled className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border font-semibold text-navy opacity-60">
            <CalendarCheck className="h-4 w-4" /> Request interview
          </button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">Contact and interview requests open once employer accounts launch.</p>
        <Link to="/contact" className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"><Flag className="h-3.5 w-3.5" /> Report this profile</Link>
      </div>
    </div>
  );
}
