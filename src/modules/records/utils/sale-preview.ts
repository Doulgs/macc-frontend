import Decimal from 'decimal.js';
import { decimalInput } from '@/utils';

export function salePreview(lines: number[], values: Record<string, string>) {
  let total = new Decimal(decimalInput(values.taxTotal ?? '') ?? '0');
  for (const index of lines) {
    const quantity = decimalInput(values[index + '../components/.quantity'] ?? '');
    const price = decimalInput(values[index + '../components/.unitPrice'] ?? '');
    if (!quantity || !price) return undefined;
    const discount = decimalInput(values[index + '../components/.discountAmount'] ?? '') ?? '0';
    total = total.plus(new Decimal(quantity).mul(price).toDecimalPlaces(2).minus(discount));
  }
  return total.toFixed(2);
}
