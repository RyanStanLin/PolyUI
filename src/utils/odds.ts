import type { OddsFormat } from '../tokens';

/**
 * Formats a probability / price in cents (1..99) into Percentage, Cents Price, or Decimal Odds.
 */
export function formatOdds(
  priceCents: number | null | undefined,
  format: OddsFormat = 'percentage',
): string {
  if (priceCents === null || priceCents === undefined || Number.isNaN(priceCents)) {
    return '—';
  }
  const clamped = Math.max(0.1, Math.min(99.9, priceCents));
  switch (format) {
    case 'price': {
      const formatted = Number.isInteger(clamped) ? String(clamped) : clamped.toFixed(1);
      return `${formatted}¢`;
    }
    case 'decimal': {
      const dec = 100 / clamped;
      return dec >= 100 ? dec.toFixed(1) : dec.toFixed(2);
    }
    case 'percentage':
    default: {
      return `${Math.round(clamped)}%`;
    }
  }
}

export function formatMultiplier(priceCents: number | null | undefined): string {
  if (priceCents === null || priceCents === undefined || priceCents <= 0) return '—';
  const mult = 100 / priceCents;
  if (mult >= 100) return `${mult.toFixed(1)}x`;
  if (mult >= 10) return `${mult.toFixed(1)}x`;
  return `${Number(mult.toFixed(2))}x`;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
