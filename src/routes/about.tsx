import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Prose, meta } from "@/components/site/page";

export const Route = createFileRoute("/about")({
  head: () => meta("About HomeStaff Zimbabwe", "HomeStaff Zimbabwe connects households with reliable domestic workers across the country, from Harare to Victoria Falls."),
  component: () => (
    <>
      <PageHeader title="About us">HomeStaff Zimbabwe connects households with reliable domestic workers across the country, from Harare to Victoria Falls.</PageHeader>
      <Prose><p>We started HomeStaff Zimbabwe to make hiring household help safer and simpler for families, and to give hardworking domestic workers a professional way to find good employers.</p><h2>Our mission</h2><p>Every profile is reviewed by our team before it goes live, and we act quickly on reports of fraud.</p></Prose>
    </>
  ),
});
