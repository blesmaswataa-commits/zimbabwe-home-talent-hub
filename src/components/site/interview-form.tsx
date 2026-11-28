import { useState, type FormEvent } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { CalendarCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { requestInterview } from '@/lib/marketplace.functions';
import { interviewSchema } from '@/lib/marketplace';
import { Field, inputClass, Honeypot, FormError, errorMessage } from './forms';
export function InterviewForm({workerId}:{workerId:string}){
 const submit=useServerFn(requestInterview);const [busy,setBusy]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState<string|null>(null);
 async function send(e:FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setError(null);try{const data=interviewSchema.parse({...Object.fromEntries(new FormData(e.currentTarget)),worker_id:workerId});await submit({data});setSent(true);}catch(e){setError(errorMessage(e));}finally{setBusy(false);}}
 if(sent)return <p role="status" className="rounded-lg bg-primary-soft p-4 text-navy">Interview request received. Our team will contact you to coordinate; this is not a confirmed appointment.</p>;
 return <form onSubmit={send} className="space-y-4"><Honeypot/><Field label="Your name"><input name="employer_name" required minLength={2} maxLength={100} className={inputClass}/></Field><Field label="Email or WhatsApp number"><input name="contact" required minLength={5} maxLength={150} className={inputClass}/></Field><Field label="Preferred interview date"><input name="preferred_date" type="date" required className={inputClass}/></Field><Field label="Job details (optional)"><textarea name="message" maxLength={2000} rows={3} className={inputClass}/></Field><p className="text-xs text-muted-foreground">Our team uses your details only to coordinate this request.</p><FormError error={error}/><Button type="submit" disabled={busy} className="h-11"><CalendarCheck/>{busy?'Sending…':'Send interview request'}</Button></form>;
}
