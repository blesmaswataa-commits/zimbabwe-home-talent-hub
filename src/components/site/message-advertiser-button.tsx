import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { startConversation } from "@/lib/marketplace.functions";

export function MessageAdvertiserButton({ listingId, label = "Message advertiser" }: { listingId: string; label?: string }) {
  const createConversation = useServerFn(startConversation);
  const navigate = useNavigate();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => { if (active) setSignedIn(!!data.user); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session?.user));
    return () => { active = false; subscription.unsubscribe(); };
  }, []);
  async function openChat() {
    setBusy(true); setError("");
    try {
      await createConversation({ data: { targetType: "listing", targetId: listingId } });
      await navigate({ to: "/inbox" });
    } catch (e) { setError(e instanceof Error ? e.message : "Could not start this conversation."); }
    finally { setBusy(false); }
  }
  if (signedIn === null) return <Button size="sm" variant="outline" disabled><MessageCircle className="size-4"/> Checking…</Button>;
  if (!signedIn) return <Button asChild size="sm" variant="outline"><Link to="/auth" search={{ next: "account" }}><MessageCircle className="size-4"/> Sign in to message</Link></Button>;
  return <div className="inline-flex flex-col gap-1"><Button size="sm" variant="outline" disabled={busy} onClick={() => void openChat()}><MessageCircle className="size-4"/>{busy ? "Opening chat…" : label}</Button>{error && <span role="alert" className="max-w-48 text-xs text-destructive">{error}</span>}</div>;
}
