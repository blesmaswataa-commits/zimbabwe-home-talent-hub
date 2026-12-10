import { createFileRoute, redirect } from "@tanstack/react-router";

// Backwards-compatible redirect: /vacancy/:jobId now resolves to the canonical
// /vacancy?jobId=... detail route so vacancy behaviour lives in one place.
export const Route = createFileRoute("/vacancy/$jobId")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/vacancy",
      search: { jobId: params.jobId, intent: undefined },
    });
  },
});
