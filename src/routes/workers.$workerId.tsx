import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, BadgeCheck, Bookmark, Briefcase, CalendarCheck, Flag, Home, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { initials } from "@/components/site/worker-card";
import { InterviewForm } from "@/components/site/interview-form";
import { MessageForm } from "@/components/site/message-form";
import { WorkerProfileClaim } from "@/components/site/worker-profile-claim";
import { AVAILABILITY_LABEL, ARRANGEMENT_LABEL, categoryLabel } from "@/lib/workers";
import { marketplaceQuery } from "@/lib/marketplace.queries";
import { whatsappLink } from "@/lib/marketplace";
import { getWorkerContact, startConversation } from "@/lib/marketplace.functions";
import { useShortlist } from "@/lib/shortlist";
import { meta } from "@/components/site/page";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/workers/$workerId")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData(marketplaceQuery);
    const worker = data.workers.find((item) => item.id === params.workerId);
    if (!worker) throw notFound();
    return { worker };
  },
  head: ({ loaderData }) => {
    const worker = loaderData?.worker;
    const title = worker ? `${worker.name} — ${categoryLabel(worker.category)} in ${worker.city} | HomeStaff Zimbabwe` : "Worker profile | HomeStaff Zimbabwe";
    const metadata = meta(title, worker?.intro ?? "Household worker profile on HomeStaff Zimbabwe.");
    return { meta: [...metadata.meta, ...(worker?.photoUrl?.startsWith("https://") ? [{ property: "og:image", content: worker.photoUrl }, { name: "twitter:image", content: worker.photoUrl }] : [])] };
  },
  notFoundComponent: () => <div className="mx-auto max-w-md px-4 py-20 text-center"><h1 className="text-xl font-bold text-navy">{t("profile.notFound")}</h1><p className="mt-2 text-muted-foreground">{t("profile.notApproved")}</p><Link to="/workers" className="mt-6 inline-block font-semibold text-primary">{t("profile.back")}</Link></div>,
  component: Profile,
});

function Profile() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const createConversation = useServerFn(startConversation);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const { worker: initial } = Route.useLoaderData();
  const { data } = useSuspenseQuery(marketplaceQuery);
  const worker = data.workers.find((item) => item.id === initial.id);
  const { ids, toggle } = useShortlist();
  const [panel, setPanel] = useState<"interview" | "report" | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [contactPhone, setContactPhone] = useState<string | null>(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  useEffect(() => { let active = true; void supabase.auth.getUser().then(({ data }) => { if (active) setSignedIn(!!data.user); }); return () => { active = false; }; }, []);
  if (!worker) return <p className="p-10 text-center">{t("profile.unavailable")}</p>;
  const saved = ids.includes(worker.id);
  const openChat = async () => { setChatLoading(true); setChatError(null); try { await createConversation({ data: { targetType: "worker", targetId: worker.id } }); await navigate({ to: "/inbox" }); } catch (error) { setChatError(error instanceof Error ? error.message : "Could not start a conversation."); } finally { setChatLoading(false); } };
  const revealContact = async () => {
    setContactLoading(true);
    setContactError(null);
    try {
      const result = await getWorkerContact({ data: { workerId: worker.id } });
      setContactPhone(result.phone);
    } catch (error) {
      setContactError(error instanceof Error ? error.message : t("profile.contactError"));
    } finally {
      setContactLoading(false);
    }
  };
  const facts = [
    ...(worker.age !== null ? [{ icon: Briefcase, label: "Age", value: `${worker.age} years` }] : []),
    { icon: Briefcase, label: t("profile.experience"), value: `${worker.experience} ${worker.experience === 1 ? "year" : "years"}` },
    { icon: Home, label: t("profile.arrangement"), value: ARRANGEMENT_LABEL[worker.arrangement] },
    { icon: CalendarCheck, label: t("profile.availability"), value: AVAILABILITY_LABEL[worker.availability] },
    { icon: MapPin, label: t("profile.location"), value: `${worker.suburb}, ${worker.city}` },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
      <Link to="/workers" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary"><ArrowLeft className="size-4" />{t("profile.all")}</Link>
      <div className="mt-6 rounded-3xl border border-border bg-card p-5 shadow-card md:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {worker.photoUrl ? <img src={worker.photoUrl} alt={worker.name} className="size-32 shrink-0 rounded-2xl object-cover ring-4 ring-primary-soft" /> : <div className="grid size-32 shrink-0 place-items-center rounded-2xl bg-primary-soft text-4xl font-extrabold text-primary ring-4 ring-primary-soft/50">{initials(worker.name)}</div>}
          <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-bold text-primary">{categoryLabel(worker.category)}</span>{worker.listing !== "free" && <span className="rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-navy">{worker.listing}</span>}</div><h1 className="mt-2 break-words text-3xl font-extrabold tracking-tight text-navy md:text-4xl">{worker.name}</h1><p className="mt-3 text-2xl font-extrabold text-navy">${worker.salary}<span className="text-sm font-medium text-muted-foreground"> {t("profile.monthExpected")}</span></p><p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">{worker.verified ? <BadgeCheck className="size-4 text-primary" /> : <ShieldCheck className="size-4 text-primary" />}{worker.verified ? t("profile.verified") : t("profile.reviewed")}</p></div>
          <Button variant="outline" aria-pressed={saved} onClick={() => toggle(worker.id)} className="h-11 shrink-0 rounded-xl"><Bookmark className={saved ? "fill-primary text-primary" : ""} />{saved ? t("profile.saved") : t("profile.shortlist")}</Button>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{facts.map((fact) => <div key={fact.label} className="rounded-xl bg-surface-muted p-4"><fact.icon className="size-4 text-primary" /><p className="mt-2 text-xs text-muted-foreground">{fact.label}</p><p className="mt-1 text-sm font-bold text-navy">{fact.value}</p></div>)}</div>
      </div>
      <section className="mt-8 border-b border-border pb-8"><h2 className="text-xl font-extrabold text-navy">{t("profile.about")} {worker.name.split(" ")[0]}</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground md:text-base">{worker.intro}</p></section>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">{signedIn ? <Button className="h-12 rounded-xl" disabled={chatLoading} onClick={() => void openChat()}><MessageCircle />{chatLoading ? "Opening chat…" : "Message privately"}</Button> : <Button asChild variant="outline" className="h-12 rounded-xl"><Link to="/auth" search={{next:"account"}}><MessageCircle />Sign in to message</Link></Button>}{signedIn ? (contactPhone ? <Button asChild className="h-12 rounded-xl"><a href={whatsappLink(contactPhone, `Hello ${worker.name}, I found your profile on HomeStaff Zimbabwe and would like to discuss household work.`)} target="_blank" rel="noopener noreferrer"><MessageCircle />{t("profile.contact")}</a></Button> : <Button variant="outline" className="h-12 rounded-xl" disabled={contactLoading} onClick={() => void revealContact()}><MessageCircle />{contactLoading ? t("profile.loadingContact") : t("profile.reveal")}</Button>) : <Button asChild variant="outline" className="h-12 rounded-xl"><Link to="/auth">{t("profile.signInContact")}</Link></Button>}{signedIn ? <Button variant="outline" className="h-12 rounded-xl" aria-expanded={panel === "interview"} onClick={() => setPanel(panel === "interview" ? null : "interview")}><CalendarCheck />{t("profile.requestInterview")}</Button> : <Button asChild variant="outline" className="h-12 rounded-xl"><Link to="/auth" search={{next:"interviews"}}>{t("profile.signInInterview")}</Link></Button>}</div>
      {chatError && <p role="alert" className="mt-2 text-sm text-destructive">{chatError}</p>}{contactError && <p role="alert" className="mt-2 text-sm text-destructive">{contactError}</p>}
      <div className="mt-5 rounded-xl border border-gold/30 bg-gold-soft p-4 text-xs leading-5 text-navy"><strong>{t("profile.safety")}</strong> {t("profile.safetyText")}</div>
      {signedIn && <WorkerProfileClaim workerId={worker.id} workerName={worker.name} />}
      <Button variant="ghost" className="mt-5 text-muted-foreground" aria-expanded={panel === "report"} onClick={() => setPanel(panel === "report" ? null : "report")}><Flag />{t("profile.report")}</Button>
      {panel && <section className="mt-5 max-w-xl rounded-2xl border border-border bg-surface-muted p-5"><h2 className="mb-5 text-xl font-extrabold text-navy">{panel === "interview" ? "Request an interview" : t("profile.reportConcern")}</h2>{panel === "interview" ? <InterviewForm workerId={worker.id} /> : <MessageForm workerId={worker.id} />}</section>}
    </div>
  );
}
