import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getWorkerInterviews, workerInterviewAction } from "@/lib/interviews.functions";
import { InterviewList } from "./interview-list";
import { FormError, errorMessage } from "./forms";
import { useLanguage } from "@/lib/language";

export function WorkerInterviews({
  managementKey,
}: {
  managementKey: { id: string; token: string };
}) {
  const { t } = useLanguage();
  const read = useServerFn(getWorkerInterviews),
    action = useServerFn(workerInterviewAction);
  const qc = useQueryClient();
  const queryKey = ["worker-interviews", managementKey.id, managementKey.token];
  const q = useQuery({
    queryKey,
    queryFn: () => read({ data: managementKey }),
    refetchInterval: 30_000,
    retry: false,
  });
  return (
    <section className="border-t border-border pt-6">
      <h2 className="mb-5 text-xl font-bold text-navy">{t("interview.mine")}</h2>
      {q.isPending && <p role="status">{t("interview.loading")}</p>}
      <FormError error={q.error ? errorMessage(q.error) : null} />
      {q.data && (
        <InterviewList
          {...q.data}
          participant="worker"
          act={async (data) => {
            await action({ data: { key: managementKey, action: data } });
            await qc.invalidateQueries({ queryKey });
          }}
        />
      )}
    </section>
  );
}
