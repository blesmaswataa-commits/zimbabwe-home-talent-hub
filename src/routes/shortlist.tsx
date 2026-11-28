import { createFileRoute,Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Bookmark } from 'lucide-react';
import { meta,PageHeader } from '@/components/site/page';
import { WorkerCard } from '@/components/site/worker-card';
import { useShortlist } from '@/lib/shortlist';
import { marketplaceQuery } from '@/lib/marketplace.queries';
export const Route=createFileRoute('/shortlist')({loader:({context})=>context.queryClient.ensureQueryData(marketplaceQuery),head:()=>meta('Your shortlisted workers — HomeStaff Zimbabwe','Compare the household workers you have saved on this device.'),component:Shortlist});
function Shortlist(){const {ids}=useShortlist();const {data}=useSuspenseQuery(marketplaceQuery);const workers=data.workers.filter(w=>ids.includes(w.id));return <><PageHeader title="Your shortlist">Saved on this device.</PageHeader><div className="mx-auto max-w-6xl px-4 py-10">{workers.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{workers.map(w=><WorkerCard key={w.id} worker={w}/>)}</div>:<div className="py-8 text-center"><Bookmark className="mx-auto size-8 text-primary"/><h2 className="mt-4 text-xl font-bold text-navy">No saved workers yet</h2><Link to="/workers" className="mt-3 inline-block font-semibold text-primary">Browse workers</Link></div>}</div></>;}
