import Decimal from 'decimal.js';

export function decimalRatio(actual: unknown, limit: unknown) {
  try {
    const denominator = new Decimal(String(limit));
    return denominator.isPositive()
      ? Math.max(0, new Decimal(String(actual)).div(denominator).mul(100).toNumber())
      : 0;
  } catch {
    return 0;
  }
}
