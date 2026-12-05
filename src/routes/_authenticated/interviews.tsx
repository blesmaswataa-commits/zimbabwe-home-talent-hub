import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { PageHeader, meta } from "@/components/site/page";
import { InterviewList } from "@/components/site/interview-list";
import { Button } from "@/components/ui/button";
import { employerInterviewsQuery } from "@/lib/interviews.queries";
import { employerInterviewAction } from "@/lib/interviews.functions";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "@tanstack/react-router";
import { useLanguage } from "@/lib/language";

export const Route = createFileRoute("/_authenticated/interviews")({
  head: () => ({
    meta: [
      ...meta(
        "My interviews — HomeStaff Zimbabwe",
        "Manage your private household-worker interview requests, invitations and outcomes.",
      ).meta,
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(employerInterviewsQuery),
  component: Interviews,
});
function Interviews() {
  const { t } = useLanguage();
  const { data } = useSuspenseQuery(employerInterviewsQuery),
    qc = useQueryClient();
  const action = useServerFn(employerInterviewAction),
    navigate = useNavigate();
  return (
    <>
      <PageHeader title={t("interviews.title")}>{t("interviews.subtitle")}</PageHeader>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex justify-end">
          <Button
            variant="outline"
            onClick={async () => {
              await qc.cancelQueries();
              qc.clear();
              await supabase.auth.signOut();
              await navigate({ to: "/auth" });
            }}
          >
            Sign out
          </Button>
        </div>
        <InterviewList
          {...data}
          participant="employer"
          act={async (data) => {
            await action({ data });
            await qc.invalidateQueries({ queryKey: ["employer-interviews"] });
          }}
        />
      </div>
    </>
  );
}
