import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Prose, meta } from "@/components/site/page";

export const Route = createFileRoute("/contact")({
  head: () => meta("Contact HomeStaff Zimbabwe", "Questions, feedback or a report about a listing? Get in touch."),
  component: () => (
    <>
      <PageHeader title="Contact">Questions, feedback or a report about a listing? Get in touch.</PageHeader>
      <Prose><p>Contact details will be added here soon.</p><h2>Report a listing</h2><p>If you believe a profile is fraudulent, include the worker's name and the page link when you contact us.</p></Prose>
    </>
  ),
});
