import { describe,it,expect } from 'vitest';
import { activeListing, BOOST_PLANS, phoneSchema, isEmployerAccount, registrationSchema } from '@/lib/marketplace';
import { CATEGORIES, searchWorkers, type Worker } from '@/lib/workers';
describe('Operating rules',()=>{
 it('7-day featured costs $1',()=>{expect(BOOST_PLANS.featured.price).toBe(1);expect(BOOST_PLANS.featured.days).toBe(7);});
 it('30-day premium costs $3',()=>{expect(BOOST_PLANS.premium.price).toBe(3);expect(BOOST_PLANS.premium.days).toBe(30);});
 it('pending profiles cannot receive active visibility',()=>{expect(activeListing({status:'pending',listing:'premium',boost_expires_at:'2026-12-31T00:00:00Z'},Date.parse('2026-11-28'))).toBe('free');});
 it('expired boosts fall back to free',()=>{expect(activeListing({status:'approved',listing:'featured',boost_expires_at:'2026-11-27T00:00:00Z'},Date.parse('2026-11-28'))).toBe('free');});
 it('unconfirmed boosts have no expiry and stay free',()=>{expect(activeListing({status:'approved',listing:'premium',boost_expires_at:null})).toBe('free');});
 it('Zimbabwe local phone numbers normalize for WhatsApp',()=>{expect(phoneSchema.parse('0772 123 456')).toBe('263772123456');});
 it('includes house managers and other domestic services as searchable categories',()=>{expect(CATEGORIES.some(c=>c.id==='house_manager')).toBe(true);expect(CATEGORIES.some(c=>c.id==='other')).toBe(true);});
 it('filters workers by category and location',()=>{
  const base:Worker={id:'1',name:'Test Worker',age:null,category:'maid',city:'Harare',suburb:'Avondale',experience:4,salary:200,arrangement:'either',availability:'immediate',intro:'Experienced household worker available for a new role.',listing:'free',registeredDaysAgo:1,verified:false};
  const other={...base,id:'2',category:'cook' as const,city:'Bulawayo'};
  expect(searchWorkers([base,other],{category:'maid',location:'Harare'}).map(w=>w.id)).toEqual(['1']);
 });
 it('only employer account types qualify to reveal worker contact details',()=>{
  expect(isEmployerAccount(['employer'])).toBe(true);
  expect(isEmployerAccount(['worker'])).toBe(false);
  expect(isEmployerAccount(['individual','seller'])).toBe(false);
  expect(isEmployerAccount(null)).toBe(false);
 });
 it('requires a complete public worker profile while allowing zero experience',()=>{
  const base={name:'Test Worker',phone:'0772123456',category:'maid',city:'Harare',suburb:'Avondale',experience:'0',salary:'150',arrangement:'either',availability:'immediate',intro:'I have several years of experience cleaning homes, washing and ironing clothes, preparing family meals, and keeping kitchens and bathrooms organised. I am reliable, punctual and careful with household belongings.',consent:'on',website:''};
  expect(registrationSchema.safeParse(base).success).toBe(true);
  expect(registrationSchema.safeParse({...base,category:''}).success).toBe(false);
  expect(registrationSchema.safeParse({...base,experience:''}).success).toBe(false);
  expect(registrationSchema.safeParse({...base,salary:'0'}).success).toBe(false);
  expect(registrationSchema.safeParse({...base,arrangement:''}).success).toBe(false);
  expect(registrationSchema.safeParse({...base,availability:''}).success).toBe(false);
  expect(registrationSchema.safeParse({...base,intro:'I can work.'}).success).toBe(false);
  expect(registrationSchema.safeParse({...base,phone:''}).success).toBe(false);
 });
 it('does not accept age as a registration field',()=>{
  const base={name:'Test Worker',phone:'0772123456',category:'maid',city:'Harare',suburb:'Avondale',experience:'0',salary:'150',arrangement:'either',availability:'immediate',intro:'I have several years of experience cleaning homes, washing and ironing clothes, preparing family meals, and keeping kitchens and bathrooms organised. I am reliable, punctual and careful with household belongings.',consent:'on'};
  expect(registrationSchema.parse({...base,age:'32'})).not.toHaveProperty('age');
 });

});
