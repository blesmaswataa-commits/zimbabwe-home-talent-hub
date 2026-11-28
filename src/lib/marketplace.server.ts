import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getRequestHeader } from '@tanstack/react-start/server';
import type { Database } from '@/integrations/supabase/types';

export function publicClient(url: string | undefined, key: string | undefined) {
 if (!url || !key) throw new Error('The service is temporarily unavailable.');
 return createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h = new Headers(init?.headers); if(key.startsWith('sb_') && h.get('Authorization')===`Bearer ${key}`) h.delete('Authorization'); h.set('apikey',key); return fetch(input,{...init,headers:h});}}});
}
export async function hash(value: string) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(x=>x.toString(16).padStart(2,'0')).join(''); }
export async function limit(client: SupabaseClient<Database>, action: string, max = 30) {
 const ip = getRequestHeader('cf-connecting-ip') || getRequestHeader('x-forwarded-for')?.split(',')[0] || 'local';
 const {data,error} = await client.rpc('consume_submission',{_key:await hash(`${action}:${ip}`),_limit:max});
 if(error || !data) throw new Error('Too many attempts. Please try again in an hour.');
}
export async function authorizeManagement(client: SupabaseClient<Database>, id: string, token: string) {
 const {data,error} = await client.from('worker_private').select('*').eq('worker_id',id).eq('token_hash',await hash(token)).maybeSingle();
 if(error || !data) throw new Error('This management link is invalid. Contact our team for help.');
 return data;
}
export function check(error: {message:string} | null) { if(error) throw new Error(error.message); }
export async function signedFile(client: SupabaseClient<Database>, path: string | null) {
 if(!path) return null;
 const {data,error} = await client.storage.from('worker-files').createSignedUrl(path,3600);
 if(error || !data) return null;
 const browserUrl = import.meta.env['VITE_SUPABASE_URL'];
 const url = new URL(data.signedUrl);
 return browserUrl ? `${browserUrl}${url.pathname}${url.search}` : data.signedUrl;
}
export async function validFile(file: FormDataEntryValue | null, photo: boolean) {
 if(!(file instanceof File) || file.size===0) { if(photo) throw new Error('Please upload a profile photo.'); return null; }
 if(file.size>5*1024*1024) throw new Error('Each file must be smaller than 5 MB.');
 const bytes = new Uint8Array(await file.arrayBuffer());
 const png = bytes[0]===137 && bytes[1]===80 && bytes[2]===78 && bytes[3]===71;
 const jpg = bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
 const webp = new TextDecoder().decode(bytes.slice(0,4))==='RIFF' && new TextDecoder().decode(bytes.slice(8,12))==='WEBP';
 const pdf = new TextDecoder().decode(bytes.slice(0,5))==='%PDF-';
 const mime = png ? 'image/png' : jpg ? 'image/jpeg' : webp ? 'image/webp' : pdf ? 'application/pdf' : null;
 if(!mime || (photo && mime==='application/pdf') || (!photo && mime!=='application/pdf')) throw new Error(photo ? 'Choose a JPEG, PNG or WebP photo.' : 'Choose a PDF CV.');
 return {bytes,mime,extension:png?'png':jpg?'jpg':webp?'webp':'pdf'};
}
