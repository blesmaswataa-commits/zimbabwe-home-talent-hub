import { ArrowRight, ClipboardCheck, FileText, MessageCircle, Search, UserPlus } from "lucide-react";
import { Link } from "@tanstack/react-router";

const tracks = [
  {
    audience: "For employers",
    title: "Find help you can feel good about",
    icon: Search,
    action: "Start your search",
    to: "/workers" as const,
    steps: [
      { icon: Search, title: "Search & compare", text: "Filter reviewed profiles by job type, location, experience and availability." },
      { icon: ClipboardCheck, title: "Build a shortlist", text: "Save promising profiles on your device and take your time to compare." },
      { icon: MessageCircle, title: "Meet & decide", text: "Contact directly on WhatsApp or request an interview. Always check references." },
    ],
  },
  {
    audience: "For job seekers",
    title: "Let your next employer find you",
    icon: UserPlus,
    action: "Create your free profile",
    to: "/register" as const,
    steps: [
      { icon: FileText, title: "Tell your story", text: "Add your experience, preferred work, expected salary and a clear photo." },
      { icon: ClipboardCheck, title: "Get reviewed", text: "Our team checks your registration before your profile is published." },
      { icon: MessageCircle, title: "Connect directly", text: "Approved employers can contact you or request an interview through your profile." },
    ],
  },
];

export function HowItWorks() {
  return (
    <section className="bg-navy py-14 text-navy-foreground md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold"><span className="h-px w-5 bg-gold" />How it works</p>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight md:text-3xl">A simpler start for both sides of the home</h2>
          <p className="mt-3 text-sm leading-6 text-navy-foreground/70">Good household working relationships start with clear information and a conversation.</p>
        </div>
        <div className="mt-9 grid gap-5 lg:grid-cols-2">
          {tracks.map((track) => (
            <div key={track.audience} className="rounded-2xl border border-navy-foreground/10 bg-navy-foreground/[0.045] p-5 md:p-7">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gold text-navy"><track.icon className="size-5" /></span>
                <div><p className="text-xs font-bold uppercase tracking-wider text-gold">{track.audience}</p><h3 className="mt-1 text-lg font-extrabold">{track.title}</h3></div>
              </div>
              <ol className="mt-7 space-y-6">
                {track.steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-gold/50 text-xs font-bold text-gold">{index + 1}</span>
                    <div><h4 className="font-bold">{step.title}</h4><p className="mt-1 text-sm leading-6 text-navy-foreground/65">{step.text}</p></div>
                  </li>
                ))}
              </ol>
              <Link to={track.to} className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-gold transition hover:gap-3">{track.action}<ArrowRight className="size-4" /></Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
