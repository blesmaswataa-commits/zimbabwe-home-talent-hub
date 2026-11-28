import { ClipboardCheck, MessageCircle, Search } from "lucide-react";

export function HowItWorks() {
  const steps = [
    { icon: Search, title: "Search", text: "Browse reviewed profiles by job type, town, salary and experience." },
    { icon: ClipboardCheck, title: "Shortlist", text: "Save the workers you like and compare their experience and references." },
    { icon: MessageCircle, title: "Contact & interview", text: "Reach out on WhatsApp or request an interview at a time that suits you." },
  ];
  return (
    <section className="bg-navy py-16 text-navy-foreground">
      <div className="mx-auto max-w-6xl px-4">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">How it works</p>
        <h2 className="mt-1.5 text-2xl font-extrabold md:text-3xl">Hire with confidence in three steps</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-navy-foreground/10 bg-navy-foreground/5 p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary text-primary-foreground"><s.icon className="h-5 w-5" /></span>
                <span className="text-sm font-semibold text-navy-foreground/60">Step {i + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-navy-foreground/70">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

