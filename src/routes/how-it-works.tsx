import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, meta } from "@/components/site/page";
import { HowItWorks } from "@/components/site/how-it-works";

export const Route = createFileRoute("/how-it-works")({
  head: () => meta("How it works — HomeStaff Zimbabwe", "How families find, shortlist and interview household workers on HomeStaff Zimbabwe."),
  component: () => (<><PageHeader eyebrow="Guide" title="How HomeStaff works">Simple for families, fair for workers.</PageHeader><HowItWorks /></>),
});
