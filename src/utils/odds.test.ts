import { describe, expect, it } from 'vitest';
import { formatCurrency, formatMultiplier, formatOdds } from './odds';

describe('odds and currency formatting', () => {
  it('formats odds across percentage, price, and decimal formats', () => {
    expect(formatOdds(64, 'percentage')).toBe('64%');
    expect(formatOdds(64, 'price')).toBe('64¢');
    expect(formatOdds(64, 'decimal')).toBe('1.56');
    expect(formatOdds(35.5, 'price')).toBe('35.5¢');
  });

  it('handles nullish or clamped boundary odds gracefully', () => {
    expect(formatOdds(null, 'percentage')).toBe('—');
    expect(formatOdds(undefined, 'price')).toBe('—');
    expect(formatOdds(Number.NaN, 'decimal')).toBe('—');
    expect(formatOdds(150, 'percentage')).toBe('100%');
  });

  it('formats combo multipliers and USD currency values', () => {
    expect(formatMultiplier(50)).toBe('2x');
    expect(formatMultiplier(25)).toBe('4x');
    expect(formatMultiplier(0)).toBe('—');
    expect(formatCurrency(100)).toBe('$100');
    expect(formatCurrency(1234.5)).toBe('$1,234.50');
  });
});
