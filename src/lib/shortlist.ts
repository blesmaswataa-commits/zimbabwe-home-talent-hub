import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
const KEY='homestaff-shortlist';
export function useShortlist(){
 const [ids,setIds]=useState<string[]>([]);
 useEffect(()=>{const read=()=>{try{const raw:unknown=JSON.parse(localStorage.getItem(KEY)??'[]');setIds(Array.isArray(raw)?raw.filter((v):v is string=>typeof v==='string'):[]);}catch{setIds([]);}};read();window.addEventListener('storage',read);window.addEventListener('shortlist-change',read);return()=>{window.removeEventListener('storage',read);window.removeEventListener('shortlist-change',read);};},[]);
 async function toggle(id:string){const {data}=await supabase.auth.getUser();if(!data.user){window.location.assign('/auth?next=shortlist');return;}const next=ids.includes(id)?ids.filter(v=>v!==id):[...ids,id];localStorage.setItem(KEY,JSON.stringify(next));setIds(next);window.dispatchEvent(new Event('shortlist-change'));}
 return {ids,toggle};
}
