import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, meta } from "@/components/site/page";
import { Field, inputClass, FormError, errorMessage } from "@/components/site/forms";
import { marketplaceQuery } from "@/lib/marketplace.queries";
import {
  manageRegistration,
  submitPayment,
  withdrawRegistration,
} from "@/lib/marketplace.functions";
import { managementSchema } from "@/lib/marketplace";
import { WorkerInterviews } from "@/components/site/worker-interviews";
export const Route = createFileRoute("/registration")({
  loader: ({ context }) => context.queryClient.ensureQueryData(marketplaceQuery),
  head: () => ({
    ...meta(
      "Manage your worker registration — HomeStaff Zimbabwe",
      "Check approval status and manage your private worker registration.",
    ),
    meta: [
      ...meta(
        "Manage your worker registration — HomeStaff Zimbabwe",
        "Check approval status and manage your private worker registration.",
      ).meta,
      { name: "robots", content: "noindex" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: Management,
});
function Management() {
  const { data: market } = useSuspenseQuery(marketplaceQuery);
  const [key, setKey] = useState<{ id: string; token: string } | null>(null),
    [error, setError] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const read = useServerFn(manageRegistration),
    pay = useServerFn(submitPayment),
    withdraw = useServerFn(withdrawRegistration);
  const qc = useQueryClient();
  useEffect(() => {
    const [id, token] = window.location.hash.slice(1).split(".");
    const parsed = managementSchema.safeParse({ id, token });
    if (parsed.success) setKey(parsed.data);
    else setError("Open the private link you received after registration.");
  }, []);
  const q = useQuery({
    queryKey: ["registration", key?.id],
    queryFn: () => (key ? read({ data: key }) : null),
    enabled: !!key,
    retry: false,
  });
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!key) return;
    setBusy(true);
    setError(null);
    try {
      const fd = new FormData(e.currentTarget);
      await pay({
        data: { ...key, plan: String(fd.get("plan")), reference: String(fd.get("reference")) },
      });
      setNotice(
        "Payment reference submitted. Your boost stays inactive until our team confirms receipt.",
      );
      await qc.invalidateQueries({ queryKey: ["registration", key.id] });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function remove() {
    if (!key || !window.confirm("Withdraw your profile? Employers will no longer see it.")) return;
    setBusy(true);
    setError(null);
    try {
      await withdraw({ data: key });
      await qc.invalidateQueries({ queryKey: ["registration", key.id] });
      setNotice("Your profile has been withdrawn.");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  const data = q.data,
    s = market.settings;
  const open = !!s?.payment_instructions.trim() && !!s.featured_price && !!s.premium_price;
  return (
    <>
      <PageHeader title="My registration">Keep this link private.</PageHeader>
      <div className="mx-auto max-w-2xl space-y-6 px-4 py-10">
        <FormError error={error ?? (q.error ? errorMessage(q.error) : null)} />
        {q.isLoading && <p>Loading your profile…</p>}
        {data && (
          <>
            <div>
              <h2 className="text-2xl font-bold text-navy">{data.worker.name}</h2>
              <p className="mt-2 font-semibold capitalize text-primary">Status: {data.status}</p>
              {data.review_note && (
                <p className="mt-3 text-muted-foreground">Team note: {data.review_note}</p>
              )}
              {data.status === "pending" && (
                <p className="mt-3 text-muted-foreground">
                  Your registration is in our review queue. It is not visible publicly yet.
                </p>
              )}
              {data.status === "approved" && (
                <Button asChild variant="outline" className="mt-4">
                  <Link to="/workers/$workerId" params={{ workerId: data.worker.id }}>
                    View public profile
                  </Link>
                </Button>
              )}
            </div>
            {notice && (
              <p role="status" className="rounded-lg bg-primary-soft p-4 text-navy">
                {notice}
              </p>
            )}
            {key && <WorkerInterviews managementKey={key} />}
            {data.status === "approved" && (
              <section className="border-t border-border pt-6">
                <h2 className="text-xl font-bold text-navy">Boost your profile</h2>
                {data.worker.listing !== "free" ? (
                  <p className="mt-3 text-muted-foreground">
                    Your {data.worker.listing} boost is active.
                  </p>
                ) : !open ? (
                  <p className="mt-3 text-muted-foreground">
                    Paid boosts are not accepting payments yet. Free listings are available.
                  </p>
                ) : data.payments.some((p) => p.status === "pending") ? (
                  <p className="mt-3 text-muted-foreground">
                    Your payment is awaiting confirmation. Please do not pay again.
                  </p>
                ) : (
                  <form onSubmit={send} className="mt-4 space-y-4">
                    <p className="whitespace-pre-line rounded-lg bg-secondary p-4 text-sm text-navy">
                      {s?.payment_instructions}
                    </p>
                    <Field label="Listing boost">
                      <select name="plan" className={inputClass}>
                        <option value="featured">7-day featured — ${s?.featured_price}</option>
                        <option value="premium">30-day premium — ${s?.premium_price}</option>
                      </select>
                    </Field>
                    <Field label="EcoCash transaction reference">
                      <input
                        name="reference"
                        required
                        minLength={3}
                        maxLength={200}
                        className={inputClass}
                      />
                    </Field>
                    <p className="text-xs text-muted-foreground">
                      Pay the exact USD amount above, then submit the transaction reference. This
                      does not confirm your payment.
                    </p>
                    <Button type="submit" disabled={busy}>
                      <CreditCard />
                      {busy ? "Submitting…" : "Submit payment reference"}
                    </Button>
                  </form>
                )}
              </section>
            )}
            {data.payments.length > 0 && (
              <section className="border-t border-border pt-6">
                <h2 className="font-bold text-navy">Payment history</h2>
                {data.payments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap justify-between gap-2 border-b border-border py-3 text-sm"
                  >
                    <span>
                      {p.plan} · ${p.amount}
                    </span>
                    <span className="capitalize">{p.status}</span>
                  </div>
                ))}
              </section>
            )}
            {data.status !== "removed" && (
              <div className="border-t border-border pt-6">
                <Button variant="destructive" disabled={busy} onClick={remove}>
                  <Trash2 />
                  Withdraw my profile
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  For corrections or data deletion, contact our team.
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
