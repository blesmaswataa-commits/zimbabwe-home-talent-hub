import { describe, it, expect } from 'vitest';
import { toCsv } from '@/lib/csv';
describe('CSV export', () => {
  it('quotes commas and quotes, and neutralises formulas', () => {
    expect(toCsv([{ a: 'x, "y"', b: '=SUM(1)' }], ['a', 'b'])).toBe('\uFEFFa,b\r\n"x, ""y""",\'=SUM(1)');
  });
});
