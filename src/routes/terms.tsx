import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, Prose, meta } from "@/components/site/page";

export const Route = createFileRoute("/terms")({
  head: () => meta("Terms of Use — HomeStaff Zimbabwe", "The rules for using HomeStaff Zimbabwe."),
  component: () => (
    <>
      <PageHeader title="Terms">The rules for using HomeStaff Zimbabwe.</PageHeader>
      <Prose><p>These terms are being finalised. HomeStaff Zimbabwe is a listing platform; employers and workers are responsible for their own agreements, references and checks.</p></Prose>
    </>
  ),
});
