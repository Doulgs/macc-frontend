import Decimal from 'decimal.js';
import { decimalInput } from '@/utils';

export function updateCatalogPrice(values: Record<string, string>, edited: string) {
  if (edited !== 'costPrice' && edited !== 'marginPercent' && edited !== 'basePrice') return values;

  const costInput = decimalInput(values.costPrice ?? '');
  if (costInput === null) return values;
  const cost = new Decimal(costInput);
  if (cost.isNegative()) return values;

  if (edited === 'basePrice') {
    const price = decimalInput(values.basePrice ?? '');
    if (price === null || cost.isZero() || new Decimal(price).isNegative()) return values;
    const margin = new Decimal(price).minus(cost).div(cost).times(100).toDecimalPlaces(4);
    return { ...values, marginPercent: margin.toFixed() };
  }

  const marginInput = decimalInput(values.marginPercent ?? '');
  if (marginInput === null) return values;
  const margin = new Decimal(marginInput);
  if (margin.lt(-100) || margin.gt(10_000)) return values;

  const price = cost.times(margin.div(100).plus(1)).toDecimalPlaces(4);
  return { ...values, basePrice: price.toFixed() };
}
