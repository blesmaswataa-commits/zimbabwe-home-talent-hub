import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { PageHeader, meta } from "@/components/site/page";

export const Route = createFileRoute("/register")({
  head: () => meta("Register as a Worker — HomeStaff Zimbabwe", "Create a free profile so families across Zimbabwe can find and hire you."),
  component: () => (
    <>
      <PageHeader eyebrow="For workers" title="Register as a Worker">Create a free profile so families across Zimbabwe can find you.</PageHeader>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-2xl border border-border p-6">
          <h2 className="font-bold text-navy">What you will need</h2>
          <ul className="mt-4 grid gap-2.5 text-sm text-muted-foreground sm:grid-cols-2">
            {["Full name and WhatsApp number", "Town and suburb", "Job category and experience", "Expected salary", "A clear profile photo", "CV and references (optional)"].map((i) => (
              <li key={i} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />{i}</li>
            ))}
          </ul>
          <p className="mt-6 rounded-xl bg-primary-soft p-4 text-sm text-navy">Online registration is opening soon. Our team reviews every profile before it goes live.</p>
          <Link to="/pricing" className="mt-4 inline-block text-sm font-semibold text-primary">See listing options →</Link>
        </div>
      </div>
    </>
  ),
});
