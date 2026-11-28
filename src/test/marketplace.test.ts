import { describe,it,expect } from 'vitest';
import { activeListing, BOOST_PLANS, phoneSchema } from '@/lib/marketplace';
describe('Operating rules',()=>{
 it('7-day featured costs $5',()=>{expect(BOOST_PLANS.featured.price).toBe(5);expect(BOOST_PLANS.featured.days).toBe(7);});
 it('30-day premium costs $20',()=>{expect(BOOST_PLANS.premium.price).toBe(20);expect(BOOST_PLANS.premium.days).toBe(30);});
 it('pending profiles cannot receive active visibility',()=>{expect(activeListing({status:'pending',listing:'premium',boost_expires_at:'2026-12-31T00:00:00Z'},Date.parse('2026-11-28'))).toBe('free');});
 it('expired boosts fall back to free',()=>{expect(activeListing({status:'approved',listing:'featured',boost_expires_at:'2026-11-27T00:00:00Z'},Date.parse('2026-11-28'))).toBe('free');});
 it('unconfirmed boosts have no expiry and stay free',()=>{expect(activeListing({status:'approved',listing:'premium',boost_expires_at:null})).toBe('free');});
 it('Zimbabwe local phone numbers normalize for WhatsApp',()=>{expect(phoneSchema.parse('0772 123 456')).toBe('263772123456');});
});
