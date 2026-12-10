import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowUpRight, Bell, Inbox, Loader2, MessageCircle, Search, Send, ShieldCheck, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { startConversation, sendChatMessage } from "@/lib/marketplace.functions";
import { Button } from "@/components/ui/button";
import { meta } from "@/components/site/page";

export const Route = createFileRoute("/_authenticated/inbox")({
  head: () => ({ meta: [...meta("Inbox | HomeStaff Zimbabwe", "Private messages and conversations on HomeStaff.").meta, { name: "robots", content: "noindex" }] }),
  component: InboxPage,
});

type Thread = { id: string; created_by: string; recipient_id: string; subject: string; context_type: string; last_message_at: string; created_at: string };
type Member = { thread_id: string; user_id: string; last_read_at: string | null };
type ChatMessage = { id: string; thread_id: string; sender_id: string; body: string; created_at: string };
type PublicProfile = { user_id: string; display_name: string | null; business_name: string | null; city: string | null; profile_photo_path: string | null };
type UserNotification = { id: string; kind: string; title: string; body: string; link: string; read_at: string | null; created_at: string };

function InboxPage() {
  const [userId, setUserId] = useState("");
  const createConversation = useServerFn(startConversation);
  const sendChat = useServerFn(sendChatMessage);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestMessages, setLatestMessages] = useState<ChatMessage[]>([]);
  const [selected, setSelected] = useState("");
  const [draft, setDraft] = useState("");
  const [search, setSearch] = useState("");
  const [matches, setMatches] = useState<PublicProfile[]>([]);
  const [showNew, setShowNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [mobileChat, setMobileChat] = useState(false);

  async function loadInbox(uid: string) {
    const membership = await supabase.from("message_thread_members").select("thread_id,user_id,last_read_at").eq("user_id", uid);
    if (membership.error) throw membership.error;
    const ownMembers = (membership.data ?? []) as Member[];
    setMembers(ownMembers);
    const notificationResult = await supabase.from("user_notifications").select("id,kind,title,body,link,read_at,created_at").eq("recipient_id", uid).order("created_at", { ascending: false }).limit(20);
    if (!notificationResult.error) setNotifications((notificationResult.data ?? []) as UserNotification[]);
    const ids = ownMembers.map(item => item.thread_id);
    if (!ids.length) { setThreads([]); setProfiles([]); setMessages([]); setSelected(""); return; }
    const threadResult = await supabase.from("message_threads").select("id,created_by,recipient_id,subject,context_type,last_message_at,created_at").in("id", ids).order("last_message_at", { ascending: false });
    if (threadResult.error) throw threadResult.error;
    const threadRows = (threadResult.data ?? []) as Thread[];
    setThreads(threadRows);
    const latestResult = await supabase.from("messages").select("id,thread_id,sender_id,body,created_at").in("thread_id", ids).order("created_at", { ascending: false }).limit(100);
    if (!latestResult.error) setLatestMessages((latestResult.data ?? []) as ChatMessage[]);
    const otherIds = [...new Set(threadRows.map(item => item.created_by === uid ? item.recipient_id : item.created_by))];
    const profileResult = await supabase.from("homestaff_public_profiles").select("user_id,display_name,business_name,city,profile_photo_path").in("user_id", otherIds);
    if (!profileResult.error) setProfiles((profileResult.data ?? []) as PublicProfile[]);
    if (!selected && threadRows.length) setSelected(threadRows[0]?.id ?? "");
    if (selected && !ids.includes(selected)) setSelected(threadRows[0]?.id ?? "");
  }

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data, error: authError } = await supabase.auth.getUser();
      if (authError || !data.user) { if (active) { setError("Please sign in to use your inbox."); setLoading(false); } return; }
      if (active) setUserId(data.user.id);
      try { await loadInbox(data.user.id); } catch (e) { if (active) setError(e instanceof Error ? e.message : "Could not load your inbox."); }
      if (active) setLoading(false);
    })();
    const channel = supabase.channel("homestaff-inbox-live").on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
      void supabase.auth.getUser().then(({ data }) => { if (data.user) void loadInbox(data.user.id); });
    }).on("postgres_changes", { event: "*", schema: "public", table: "user_notifications" }, () => {
      void supabase.auth.getUser().then(({ data }) => { if (data.user) void loadInbox(data.user.id); });
    }).subscribe();
    return () => { active = false; void supabase.removeChannel(channel); };
  }, []);

  useEffect(() => {
    if (!selected || !userId) { setMessages([]); return; }
    let active = true;
    void supabase.from("messages").select("id,thread_id,sender_id,body,created_at").eq("thread_id", selected).order("created_at", { ascending: true }).then(({ data, error: readError }) => {
      if (!active) return;
      if (readError) setError(readError.message);
      else setMessages((data ?? []) as ChatMessage[]);
    });
    const ownMember = members.find(item => item.thread_id === selected);
    if (ownMember) void supabase.from("message_thread_members").update({ last_read_at: new Date().toISOString() }).eq("thread_id", selected).eq("user_id", userId);
    return () => { active = false; };
  }, [selected, userId, members]);

  useEffect(() => {
    if (search.trim().length < 2) { setMatches([]); return; }
    const timer = setTimeout(() => {
      void supabase.from("homestaff_public_profiles").select("user_id,display_name,business_name,city,profile_photo_path")
        .or("display_name.ilike.%"+search.trim()+"%,business_name.ilike.%"+search.trim()+"%").limit(8)
        .then(({ data }) => setMatches(((data ?? []) as PublicProfile[]).filter(item => item.user_id !== userId)));
    }, 250);
    return () => clearTimeout(timer);
  }, [search, userId]);

  const currentThread = threads.find(item => item.id === selected);
  const otherId = currentThread ? (currentThread.created_by === userId ? currentThread.recipient_id : currentThread.created_by) : "";
  const other = profiles.find(item => item.user_id === otherId);
  const unreadNotifications = notifications.filter(item => !item.read_at).length;
  const unreadCount = useMemo(() => threads.filter(thread => {
    const member = members.find(item => item.thread_id === thread.id);
    const latest = latestMessages.find(message => message.thread_id === thread.id);
    return latest && latest.sender_id !== userId && (!member?.last_read_at || latest.created_at > member.last_read_at);
  }).length, [threads, members, latestMessages, userId]);

  async function startChat(profile: PublicProfile) {
    setError("");
    const created = await createConversation({ data: { targetType: "profile", targetId: profile.user_id } });
    setSelected(created.threadId); setShowNew(false); setSearch(""); setMobileChat(true);
    await loadInbox(userId);
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim() || !selected) return;
    setSending(true); setError("");
    try { await sendChat({ data: { threadId: selected, body: draft.trim() } }); setDraft(""); const refreshed = await supabase.from("messages").select("id,thread_id,sender_id,body,created_at").eq("thread_id", selected).order("created_at", { ascending: true }); setMessages((refreshed.data ?? []) as ChatMessage[]); await loadInbox(userId); } catch (e) { setError(e instanceof Error ? e.message : "Message could not be sent."); }
    setSending(false);
  }

  if (loading) return <main className="mx-auto max-w-6xl px-4 py-16 text-center text-muted-foreground"><Loader2 className="mx-auto size-6 animate-spin" /><p className="mt-3">Opening your inbox…</p></main>;

  return <main className="mx-auto max-w-7xl px-2 py-3 sm:px-6 sm:py-8">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-forest-deep via-forest to-primary p-5 text-white shadow-lg sm:p-7">
      <div><p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.18em] text-white/75"><ShieldCheck className="size-4" /> Private HomeStaff messages</p><h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Your messages</h1><p className="mt-1 text-sm text-white/80">A friendly place to connect, ask questions and get things done.</p></div>
      <Button onClick={() => { setShowNew(v => !v); setMobileChat(false); }} className="h-11 rounded-full bg-white px-5 font-bold text-forest shadow-md hover:bg-white/90"><MessageCircle className="size-4" /> New message</Button>
    </div>
    {notifications.length > 0 && <section className="mb-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"><div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><Bell className="size-5 text-primary"/><h2 className="font-extrabold text-navy">Updates & notifications</h2></div><span className="text-xs font-semibold text-muted-foreground">{unreadNotifications} unread</span></div><div className="grid gap-2 sm:grid-cols-2">{notifications.map(note=><button key={note.id} onClick={async()=>{if(!note.read_at){await supabase.from("user_notifications").update({read_at:new Date().toISOString()}).eq("id",note.id);setNotifications(items=>items.map(item=>item.id===note.id?{...item,read_at:new Date().toISOString()}:item));}window.location.assign(note.link);}} className={"rounded-xl border p-3 text-left transition hover:border-primary/40 "+(note.read_at?"border-border bg-background":"border-primary/25 bg-primary/5")}><div className="flex items-start justify-between gap-2"><strong className="text-sm text-navy">{note.title}</strong>{!note.read_at&&<span className="mt-1 size-2 shrink-0 rounded-full bg-primary"/>}</div><p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{note.body}</p><span className="mt-2 block text-[10px] text-muted-foreground">{new Date(note.created_at).toLocaleString("en-GB")}</span></button>)}</div></section>}
    {error && <p role="alert" className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>}
    {showNew && <section className="mb-5 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5"><h2 className="font-extrabold text-navy">Start a conversation</h2><p className="mt-1 text-sm text-muted-foreground">Search for a public HomeStaff profile by name or business name.</p><div className="relative mt-3"><Search className="absolute left-3 top-3 size-4 text-muted-foreground"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search people or businesses…" className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm outline-none focus:ring-2 focus:ring-primary/30"/></div>{matches.length>0 && <div className="mt-3 grid gap-2 sm:grid-cols-2">{matches.map(profile=><button key={profile.user_id} onClick={()=>void startChat(profile)} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 text-left hover:border-primary/40"><span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="size-5"/></span><span className="min-w-0 flex-1"><strong className="block truncate text-sm text-navy">{profile.business_name || profile.display_name || "HomeStaff member"}</strong><span className="text-xs text-muted-foreground">{profile.city || "HomeStaff user"}</span></span><ArrowUpRight className="size-4 text-primary"/></button>)}</div>}</section>}
    <section className="grid min-h-[72vh] overflow-hidden rounded-3xl border border-border bg-card shadow-xl md:grid-cols-[340px_1fr]">
      <aside className={mobileChat ? "hidden border-r border-border md:block" : "border-r border-border"}>
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-5"><div><h2 className="text-lg font-extrabold text-navy">Chats</h2><p className="text-xs text-muted-foreground">{threads.length} conversations · {unreadCount} unread</p></div><Inbox className="size-5 text-primary"/></div>
        {threads.length===0 ? <div className="px-5 py-14 text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary"><MessageCircle className="size-7"/></span><h3 className="mt-4 font-bold text-navy">Your inbox is ready</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">When you contact a worker, employer, seller or service provider, your private conversation will appear here.</p><Button variant="outline" className="mt-4" onClick={()=>setShowNew(true)}>Find someone to message</Button></div> : <div className="max-h-[65vh] overflow-y-auto">{threads.map(thread=>{const peer=profiles.find(p=>p.user_id===(thread.created_by===userId?thread.recipient_id:thread.created_by));const active=selected===thread.id;return <button key={thread.id} onClick={()=>{setSelected(thread.id);setMobileChat(true);}} className={"flex w-full items-center gap-3 border-b border-border/60 p-4 text-left transition hover:bg-primary/5 "+(active?"bg-primary/10":"bg-card")}><span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary/15 to-gold/30 text-primary"><UserRound className="size-5"/></span><span className="min-w-0 flex-1"><strong className="block truncate text-sm text-navy">{peer?.business_name||peer?.display_name||"HomeStaff member"}</strong><span className="mt-1 block truncate text-xs text-muted-foreground">{latestMessages.find(message=>message.thread_id===thread.id)?.body || thread.subject}</span></span><span className="text-[10px] text-muted-foreground">{new Date(thread.last_message_at).toLocaleDateString("en-GB")}</span></button>;})}</div>}
      </aside>
      <div className={mobileChat ? "flex min-h-[68vh] flex-col" : "hidden min-h-[68vh] flex-col md:flex"}>
        {currentThread ? <><header className="flex items-center gap-3 border-b border-border bg-card px-4 py-4 shadow-sm"><button className="rounded-lg p-2 hover:bg-muted md:hidden" onClick={()=>setMobileChat(false)} aria-label="Back to conversations"><ArrowLeft className="size-5"/></button><span className="grid size-10 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="size-5"/></span><div className="min-w-0"><h2 className="truncate font-extrabold text-navy">{other?.business_name||other?.display_name||"HomeStaff member"}</h2><p className="text-xs text-muted-foreground">{other?.city||"HomeStaff member"} · Private chat</p></div></header>
          <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-[#eaf2eb] p-4 sm:p-6">{messages.map(message=><div key={message.id} className={"flex "+(message.sender_id===userId?"justify-end":"justify-start")}><div className={"max-w-[88%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] "+(message.sender_id===userId?"rounded-br-md bg-[#d9fdd3] text-[#173b26]":"rounded-bl-md border border-white/70 bg-white text-navy")}><p className="whitespace-pre-wrap break-words text-sm leading-6">{message.body}</p><p className={"mt-1 flex items-center justify-end gap-1 text-[10px] "+(message.sender_id===userId?"text-primary-foreground/70":"text-muted-foreground")}>{new Date(message.created_at).toLocaleString("en-GB",{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"})}</p></div></div>)}{messages.length===0&&<div className="m-auto max-w-xs text-center"><MessageCircle className="mx-auto size-8 text-primary/60"/><p className="mt-3 text-sm text-muted-foreground">This conversation is open. Send the first message below.</p></div>}</div>
          <div className="border-t border-border bg-[#f4f8f4] px-4 py-2 text-xs leading-5 text-muted-foreground">Use this private conversation to exchange additional work history and reference details. Messages are text-only; do not send identity-document scans, passwords or financial details.</div><form onSubmit={sendMessage} className="flex items-end gap-2 border-t border-border bg-[#f4f8f4] p-3 sm:p-4"><textarea value={draft} onChange={e=>setDraft(e.target.value)} maxLength={5000} rows={2} placeholder="Write a message…" className="max-h-32 min-h-12 flex-1 resize-y rounded-3xl border border-border bg-white px-4 py-3 text-sm outline-none shadow-sm focus:ring-2 focus:ring-primary/30"/><Button type="submit" disabled={sending||!draft.trim()} className="size-12 shrink-0 rounded-full px-0 shadow-md"><Send className="size-4"/></Button></form>
        </> : <div className="m-auto hidden max-w-sm px-6 text-center md:block"><span className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary"><Inbox className="size-8"/></span><h2 className="mt-4 text-xl font-extrabold text-navy">Your conversations, in one place</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Choose a conversation to reply, or start a new chat with a HomeStaff member.</p></div>}
      </div>
    </section>
  </main>;
}
