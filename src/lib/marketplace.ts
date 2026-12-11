import { z } from 'zod';
import { CATEGORIES, type Listing, type Worker } from './workers';
import type { Database } from '@/integrations/supabase/types';

export const BOOST_PLANS = { featured: { days: 7, price: 1 }, premium: { days: 30, price: 3 } } as const;
export const phoneSchema = z.string().trim().regex(/^\+?[0-9 ()-]{9,20}$/, 'Enter a valid phone number, including country code.').transform(v => { const n = v.replace(/\D/g, ''); return n.startsWith('0') ? `263${n.slice(1)}` : n; });
export const registrationSchema = z.object({
 name: z.string().trim().min(2).max(100), phone: phoneSchema,
 category: z.enum(CATEGORIES.map(c => c.id)), city: z.string().trim().min(2).max(80), suburb: z.string().trim().min(2).max(80),
 experience: z.preprocess(v => v === '' || v === undefined ? Number.NaN : Number(v), z.number().int().min(0).max(70)), salary: z.coerce.number().positive().max(10000),
 arrangement: z.enum(['live_in','live_out','either']), availability: z.enum(['immediate','two_weeks','one_month']),
 intro: z.string().trim().min(100, 'Please provide at least 100 characters describing your real skills, experience and the work you can do.').max(1500).refine((value) => !/\[[^\]]+\]/.test(value), 'Remove template placeholders such as [hotel/residential] and enter your actual details.').refine((value) => !/^(i'?m good at what i do|hardworking and honest|i can do any job)\.?$/i.test(value.trim()), 'Please replace generic wording with specific skills and experience.').refine((value) => value.split(/\s+/).filter((word) => word.length > 2).length >= 12, 'Add more detail about your skills, duties, experience or strengths.'), reference_notes: z.string().trim().max(1500).default(''), consent: z.literal('on'), website: z.string().max(0).default(''),
});
export const messageSchema = z.object({ name: z.string().trim().min(2).max(100), contact: z.string().trim().min(5).max(150), message: z.string().trim().min(10).max(2000), kind: z.enum(['support','report']), worker_id: z.string().uuid().nullable(), website: z.string().max(0).default('') });
export const interviewSchema = z.object({ worker_id: z.string().uuid(), employer_name: z.string().trim().min(2).max(100), contact: z.string().trim().min(5).max(150), preferred_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v => { const date = new Date(`${v}T23:59:59Z`); return Number.isFinite(date.getTime()) && date.getTime() >= Date.now(); }, 'Choose today or a future date.'), message: z.string().trim().max(2000), website: z.string().max(0).default('') });
export const managementSchema = z.object({ id: z.string().uuid(), token: z.string().uuid() });
export const paymentSchema = managementSchema.extend({ plan: z.enum(['featured','premium']), reference: z.string().trim().min(3).max(200) });
export const settingsSchema = z.object({ support_contact: z.string().trim().max(200), payment_instructions: z.string().trim().max(1000), featured_price: z.number().positive().max(10000).nullable(), premium_price: z.number().positive().max(10000).nullable(), launch_date: z.string().regex(/^\\d{4}-\\d{2}-\\d{2}$/), launch_promo_enabled: z.boolean() });
export type WorkerRow = Database['public']['Tables']['workers']['Row'];
export function activeListing(row: Pick<WorkerRow,'listing'|'boost_expires_at'|'status'>, now = Date.now()): Listing {
 if (row.status !== 'approved' || !row.boost_expires_at || Date.parse(row.boost_expires_at) <= now) return 'free';
 return row.listing === 'featured' || row.listing === 'premium' ? row.listing : 'free';
}
export function toWorker(row: WorkerRow, photoUrl: string | null): Worker {
 return { ...row, category: registrationSchema.shape.category.parse(row.category), arrangement: registrationSchema.shape.arrangement.parse(row.arrangement), availability: registrationSchema.shape.availability.parse(row.availability), listing: activeListing(row), registeredDaysAgo: Math.max(0, (Date.now()-Date.parse(row.created_at))/86400000), verified: false, photoUrl, phone: row.phone };
}
export function isEmployerAccount(accountTypes: readonly string[] | null | undefined): boolean {
 return Array.isArray(accountTypes) && accountTypes.includes('employer');
}
export function whatsappLink(phone: string, message: string) { return `https://wa.me/${phoneSchema.parse(phone)}?text=${encodeURIComponent(message)}`; }
