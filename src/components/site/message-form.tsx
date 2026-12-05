import { useEffect, useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Send, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { submitMessage } from '@/lib/marketplace.functions';
import { messageSchema } from '@/lib/marketplace';
import { supabase } from '@/integrations/supabase/client';
import { Field, inputClass, Honeypot, FormError, errorMessage } from './forms';
export function MessageForm({workerId=null}:{workerId?:string|null}){
 const submit=useServerFn(submitMessage);const [busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState<string|null>(null),[signedIn,setSignedIn]=useState<boolean|null>(null);
 useEffect(()=>{let active=true;void supabase.auth.getUser().then(({data})=>{if(active)setSignedIn(!!data.user);});return()=>{active=false;};},[]);
 async function send(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError(null);try{const data=messageSchema.parse({...Object.fromEntries(new FormData(e.currentTarget)),kind:workerId?'report':'support',worker_id:workerId});await submit({data});setSent(true);}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
 if(signedIn===null)return <p role="status">Checking sign-in…</p>;
 if(!signedIn)return <div className="space-y-2"><p className="text-sm text-muted-foreground">Create an account or sign in before sending a message or report.</p><Button asChild><Link to="/auth">Sign in / Create account</Link></Button></div>;
 if(sent)return <p role="status" className="flex gap-2 rounded-lg bg-primary-soft p-5 text-navy"><CheckCircle2 className="size-5 shrink-0 text-primary"/>Your message has been received. Our team will review it.</p>;
 return <form onSubmit={send} className="space-y-4"><Honeypot/><Field label="Your name"><input name="name" required minLength={2} maxLength={100} className={inputClass}/></Field><Field label="Email or WhatsApp number"><input name="contact" required minLength={5} maxLength={150} className={inputClass}/></Field><Field label={workerId?'What happened?':'Message'}><textarea name="message" required minLength={10} maxLength={2000} rows={4} className={inputClass}/></Field><p className="text-xs text-muted-foreground">Your message and contact details are shared only with our team.</p><FormError error={error}/><Button type="submit" disabled={busy} className="h-11"><Send/>{busy?'Sending…':workerId?'Submit report':'Send message'}</Button></form>;
}
