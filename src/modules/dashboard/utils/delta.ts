import Decimal from 'decimal.js';

export function delta(current: string, previous?: string) {
  if (previous === undefined) return null;
  try {
    const baseline = new Decimal(previous);
    if (baseline.isZero()) return null;
    return new Decimal(current)
      .minus(baseline)
      .div(baseline.abs())
      .mul(100)
      .toDecimalPlaces(1)
      .toNumber();
  } catch {
    return null;
  }
}
