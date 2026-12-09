import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askHomeStaffAI, askHomeStaffAdminAI } from "@/lib/home-staff-ai.functions";

type Message = { role: "user" | "assistant"; content: string };
type ReviewItem = { id: string; kind: "worker" | "vacancy" | "service-listing"; label: string; detail: string };
type ReviewTarget = (kind: ReviewItem["kind"], id: string) => void;

export function HomeStaffAI({
  mode = "public",
  context = "",
  reviewItems = [],
  onReview,
}: {
  mode?: "public" | "admin";
  context?: string;
  reviewItems?: ReviewItem[];
  onReview?: ReviewTarget;
}) {
  const [open, setOpen] = useState(mode === "admin");
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: mode === "admin"
        ? "Hello. I can help analyse the dashboard and recommend moderation next steps. I cannot approve or reject anything for you."
        : "Hello! I’m HomeStaff AI. I can help you find household workers and jobs, explore property and accommodation, buy or sell items, discover home-service professionals, and use HomeStaff tools. What would you like to know?",
    },
  ]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const askPublic = useServerFn(askHomeStaffAI);
  const askAdmin = useServerFn(askHomeStaffAdminAI);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || busy) return;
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
      setMessages((current) => [...current, { role: "assistant", content: result.reply }]);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to reach HomeStaff AI.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={mode === "admin" ? "w-full" : open ? "fixed inset-0 z-50 bg-background" : "fixed bottom-5 right-4 z-50"}>
      {mode === "public" && !open && (
        <Button
          onClick={() => setOpen(true)}
          className="h-14 rounded-full px-5 shadow-xl"
          aria-label="Chat with HomeStaff AI"
        >
          <MessageCircle className="mr-2 size-5" /> Ask HomeStaff AI
        </Button>
      )}
      {(open || mode === "admin") && (
        <section className={mode === "admin"
          ? "overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
          : "flex h-[100dvh] min-h-0 w-full flex-col overflow-hidden bg-card"}>
          <header className="flex items-center justify-between gap-3 bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="size-5" />
              <div>
                <p className="font-bold">HomeStaff AI</p>
                <p className="text-xs opacity-90">{mode === "admin" ? "Private admin copilot" : "Customer care"}</p>
              </div>
            </div>
            {mode === "public" && (
              <Button size="icon" variant="ghost" onClick={() => setOpen(false)} aria-label="Close chat" className="text-primary-foreground hover:bg-white/15">
                <X className="size-5" />
              </Button>
            )}
          </header>
          {mode === "admin" && reviewItems.length > 0 && (
            <div className="border-b border-border bg-muted/40 p-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">OPEN A PENDING RECORD</p>
              <div className="flex flex-wrap gap-2">
                {reviewItems.map((item) => (
                  <Button key={`${item.kind}-${item.id}`} type="button" size="sm" variant="outline" onClick={() => onReview?.(item.kind, item.id)}>
                    {item.kind === "worker" ? "Worker" : item.kind === "vacancy" ? "Vacancy" : "Service listing"}: {item.label}
                  </Button>
                ))}
              </div>
            </div>
          )}
          <div className={mode === "admin" ? "max-h-80 space-y-3 overflow-y-auto p-4" : "min-h-0 flex-1 space-y-3 overflow-y-auto p-4"}>
            {messages.map((message, index) => (
              <div key={index} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                {message.content}
              </div>
            ))}
            {busy && <p className="text-xs text-muted-foreground">HomeStaff AI is thinking…</p>}
            {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
          </div>
          <form onSubmit={submit} className="flex items-center gap-2 border-t border-border p-3">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={1200}
              placeholder="Ask a question…"
              aria-label="Message HomeStaff AI"
              className="h-11 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            />
            <Button type="submit" size="icon" disabled={busy || !draft.trim()} aria-label="Send message">
              <Send className="size-4" />
            </Button>
          </form>
          <p className="px-3 pb-3 text-[11px] text-muted-foreground">
            AI can make mistakes. Never share passwords, PINs or one-time codes.
          </p>
        </section>
      )}
    </div>
  );
}
