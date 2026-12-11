import { useEffect, useRef, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, Home, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askHomeStaffAI, askHomeStaffAdminAI, confirmHomeStaffAIAction } from "@/lib/home-staff-ai.functions";

type ResultCard = { kind: "worker" | "vacancy" | "service-listing"; id: string; name: string; role: string; photoUrl: string | null; href: string; city: string; suburb: string; description?: string };
type Message = { role: "user" | "assistant"; content: string; cards?: ResultCard[] };
type ReviewItem = { id: string; kind: "worker" | "vacancy" | "service-listing" | "profile-claim" | "support" | "report"; label: string; detail: string };
type ReviewTarget = (kind: ReviewItem["kind"], id: string) => void;
type ActionProposal = { runId: string; kind: ReviewItem["kind"]; id: string; status: "approved" | "rejected" | "resolved"; label: string };

export function HomeStaffAI({
  mode = "public",
  context = "",
  reviewItems = [],
  onReview,
  initialOpen = false,
}: {
  mode?: "public" | "admin";
  context?: string;
  reviewItems?: ReviewItem[];
  onReview?: ReviewTarget;
  initialOpen?: boolean;
}) {
  const [open, setOpen] = useState(initialOpen);
  function goHome() {
    window.location.replace("/");
  }
  // Keep the chat synchronized when navigation changes /admin?ai=1 on an already-mounted dashboard.
  useEffect(() => {
    if (initialOpen) setOpen(true);
  }, [initialOpen]);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: mode === "admin"
        ? "Hello. I can review pending workers, vacancies and service listings, explain risks, and prepare a moderation action. After inspecting a record, type an exact command such as “approve worker [UUID]” or “reject vacancy [UUID]”. I will show a separate confirmation button; nothing changes until you press it."
        : "Hello! I’m HomeStaff AI. I can help you find household workers and jobs, explore property and accommodation, buy or sell items, discover home-service professionals, and use HomeStaff tools. What would you like to know?",
    },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const askPublic = useServerFn(askHomeStaffAI);
  const askAdmin = useServerFn(askHomeStaffAdminAI);
  const confirmAIAction = useServerFn(confirmHomeStaffAIAction);
  const [proposal, setProposal] = useState<ActionProposal | null>(null);
  const [actionBusy, setActionBusy] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Keep the newest message visible after sending or receiving a reply.
  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, busy, proposal]);

  async function confirmProposal() {
    if (!proposal || actionBusy) return;
    setActionBusy(true);
    setError("");
    try {
      await confirmAIAction({ data: {
        runId: proposal.runId, kind: proposal.kind, id: proposal.id,
        status: proposal.status, note: "",
      } });
      setMessages((current) => [...current, {
        role: "assistant",
        content: `Confirmed. The ${proposal.kind.replace("-", " ")} action was completed and recorded in the AI audit log. Refresh the dashboard to see the updated status.`,
      }]);
      setProposal(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The confirmed action could not be completed.");
    } finally {
      setActionBusy(false);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
    const approvalMatch = mode === "admin"
      ? question.match(/^\s*(approve|reject)\s+(worker|vacancy|service listing|profile claim)\s+([0-9a-f-]{36})\s*$/i)
      : null;
    const resolveMatch = mode === "admin" && !approvalMatch
      ? question.match(/^\s*resolve\s+(support|report)\s+([0-9a-f-]{36})\s*$/i)
      : null;
    if (approvalMatch || resolveMatch) {
      const isResolve = resolveMatch !== null;
      const verb = isResolve ? "resolve" : approvalMatch?.[1]?.toLowerCase() ?? "reject";
      const type = (isResolve ? resolveMatch?.[1] : approvalMatch?.[2])?.toLowerCase() ?? "";
      const id = isResolve ? resolveMatch?.[2] : approvalMatch?.[3];
      const kind: ReviewItem["kind"] = isResolve
        ? type === "support" ? "support" : "report"
        : type === "worker" ? "worker" : type === "vacancy" ? "vacancy" : type === "profile claim" ? "profile-claim" : "service-listing";
      if (!id) return;
      const item = reviewItems.find((entry) => entry.kind === kind && entry.id === id);
      if (!item) {
        setMessages((current) => [...current, { role: "user", content: question }, { role: "assistant", content: "I could not match that ID to a currently pending item in the dashboard queue. Refresh the dashboard and use the exact ID shown in the record." }]);
        setDraft("");
        return;
      }
      setMessages((current) => [...current, { role: "user", content: question }, { role: "assistant", content: "I have prepared the requested moderation action. Nothing has changed yet. Review the record and press the confirmation button below to execute it." }]);
      setProposal({ runId: crypto.randomUUID(), kind, id, status: verb === "resolve" ? "resolved" : verb === "approve" ? "approved" : "rejected", label: item.label });
      setDraft("");
      return;
    }
    const next = [...messages, { role: "user" as const, content: question }];
    setMessages(next);
    setDraft("");
    setError("");
    setBusy(true);
    try {
      const args = {
        message: question,
        history: messages.slice(-8).map(({ role, content }) => ({ role, content })),
        ...(mode === "admin" ? { context } : {}),
      };
      const result = mode === "admin"
        ? await askAdmin({ data: args })
        : await askPublic({ data: { ...args, mode: "public" } });
      setMessages((current) => [...current, { role: "assistant", content: result.reply, ...(mode === "public" ? { cards: result.cards } : {}) }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reach HomeStaff AI.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={mode === "admin" ? (open ? "fixed inset-0 z-[70] bg-background" : "w-full") : open ? "fixed inset-0 z-[100] bg-background" : "fixed bottom-5 right-4 z-50"}>
      {mode === "admin" && !open && (
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-bold text-navy">HomeStaff AI · Admin assistant</p>
              <p className="mt-1 text-sm text-muted-foreground">Open a dedicated chat workspace to review queues and prepare admin actions.</p>
            </div>
            <Button type="button" onClick={() => setOpen(true)}>
              <MessageCircle className="mr-2 size-4" /> Open HomeStaff AI
            </Button>
          </div>
        </div>
      )}
      {mode === "public" && !open && (
        <Button
          onClick={() => setOpen(true)}
          className="size-11 rounded-full p-0 shadow-lg"
          aria-label="Ask HomeStaff AI"
          title="Ask HomeStaff AI"
        >
          <MessageCircle className="size-5" />
        </Button>
      )}
      {open && (
        <section className={mode === "admin"
          ? "flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-card"
          : "flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-card"}>
          <header className="flex items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            {mode === "public" ? (
              <a href="/" className="flex items-center gap-2 text-left text-primary-foreground no-underline" aria-label="Return to HomeStaff homepage">
                <Bot className="size-5" />
                <span>
                  <span className="block font-bold">HomeStaff AI</span>
                  <span className="block text-xs opacity-90">HomeStaff homepage</span>
                </span>
              </a>
            ) : (
              <div className="flex items-center gap-2">
                <Bot className="size-5" />
                <div>
                  <p className="font-bold">HomeStaff AI</p>
                  <p className="text-xs opacity-90">Private admin copilot</p>
                </div>
              </div>
            )}
            {mode === "public" && (
              <a href="/" aria-label="Go to Home" title="Go to Home" className="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium text-primary-foreground no-underline hover:bg-white/15">
                <Home className="size-4" />
                <span>Home</span>
              </a>
            )}
            {(mode === "public" || mode === "admin") && (
              <Button size="icon" variant="ghost" onClick={() => setOpen(false)} aria-label="Close chat" className="text-primary-foreground hover:bg-white/15">
                <X className="size-5" />
              </Button>
            )}
          </header>
          {mode === "admin" && reviewItems.length > 0 && (
            <div className="max-h-[22dvh] overflow-y-auto border-b border-border bg-muted/40 p-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">OPEN A PENDING RECORD</p>
              <div className="flex flex-wrap gap-2">
                {reviewItems.map((item) => (
                  <Button key={`${item.kind}-${item.id}`} type="button" size="sm" variant="outline" onClick={() => onReview?.(item.kind, item.id)}>
                    {item.kind === "worker" ? "Worker" : item.kind === "vacancy" ? "Vacancy" : item.kind === "service-listing" ? "Service listing" : item.kind === "profile-claim" ? "Profile claim" : item.kind === "support" ? "Support case" : "Safety report"}: {item.label} <span className="font-mono text-[10px] opacity-70">{item.id}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}
          <div ref={messagesContainerRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, index) => (
              <div key={index} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                {message.content}
                {message.role === "assistant" && message.cards && message.cards.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {message.cards.map((card) => (
                      <a
                        key={card.id}
                        href={card.href}
                        onClick={(event) => {
                          event.preventDefault();
                          window.location.assign(card.href);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg border border-border bg-card p-2 text-left text-foreground no-underline transition hover:border-primary/50"
                      >
                        {card.photoUrl ? (
                          <img src={card.photoUrl} alt={card.name} loading="lazy" className="size-11 shrink-0 rounded-md object-cover" />
                        ) : (
                          <div aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-md bg-primary-soft text-base font-bold text-primary">
                            {card.role.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold">{card.name}</span>
                          <span className="block truncate text-xs capitalize text-muted-foreground">{card.role}{[card.suburb, card.city].filter(Boolean).length ? ` · ${[card.suburb, card.city].filter(Boolean).join(", ")}` : ""}</span>
                          {card.description && <span className="block truncate text-[10px] leading-4 text-muted-foreground">{card.description}</span>}
                        </span>
                        <span className="shrink-0 text-[11px] font-bold text-primary">{card.kind === "vacancy" ? "View vacancy" : card.kind === "service-listing" ? "View listing" : "View profile"} <span aria-hidden="true">›</span></span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {busy && <p className="text-xs text-muted-foreground">HomeStaff AI is thinking…</p>}
            {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          </div>
          {mode === "admin" && proposal && (
            <div className="mx-3 mb-3 rounded-xl border border-amber-500/50 bg-amber-50 p-3 text-foreground dark:bg-amber-950/30">
              <p className="text-sm font-semibold">Confirm moderation action</p>
              <p className="mt-1 text-sm">{proposal.status === "approved" ? "Approve" : proposal.status === "rejected" ? "Reject" : "Resolve"} {proposal.kind === "service-listing" ? "service listing" : proposal.kind === "profile-claim" ? "profile claim" : proposal.kind}: {proposal.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">Record ID: {proposal.id}. This changes the live database after you confirm.</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button type="button" disabled={actionBusy} onClick={() => void confirmProposal()}>{actionBusy ? "Applying…" : `Confirm ${proposal.status}`}</Button>
                <Button type="button" variant="outline" disabled={actionBusy} onClick={() => setProposal(null)}>Cancel</Button>
              </div>
            </div>
          )}
          <form onSubmit={submit} className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={1200}
              placeholder={mode === "admin" ? "Ask about the queue, or: approve worker UUID / approve profile claim UUID / resolve report UUID" : "Ask a question…"}
              aria-label="Message HomeStaff AI"
              className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            />
            <Button type="submit" size="icon" disabled={busy || !draft.trim()} aria-label="Send message">
              <Send className="size-4" />
            </Button>
          </form>
          <p className="px-3 pb-3 text-[11px] text-muted-foreground">
            {mode === "admin" ? "Actions require your separate confirmation. AI recommendations are not proof; inspect the record before deciding." : "AI can make mistakes. Never share passwords, PINs or one-time codes."}
          </p>
        </section>
      )}
    </div>
  );
}
