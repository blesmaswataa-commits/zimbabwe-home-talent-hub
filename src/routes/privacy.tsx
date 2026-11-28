import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Prose, meta } from "@/components/site/page";

export const Route = createFileRoute("/privacy")({
  head: () => meta("Privacy Policy — HomeStaff Zimbabwe", "How we handle your personal information."),
  component: () => (
    <>
      <PageHeader title="Privacy Policy">How we handle your personal information.</PageHeader>
      <Prose><p>This policy is being finalised. We only collect the information needed to show worker profiles and connect employers with workers, and we never sell personal data.</p></Prose>
    </>
  ),
});
