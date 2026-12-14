import Decimal from 'decimal.js';
import { decimalOrZero, isFilled, roundDecimal, toDecimal } from './import-values';
import type { ImportItem, PricingMethod } from './catalog-import.types';

/** Taxes charged on the sale, used by the "net margin" method. */
export function saleTaxRate(item: Pick<ImportItem, 'kind' | 'icmsRate' | 'issRate' | 'pisRate' | 'cofinsRate'>) {
  const main = item.kind === 'SERVICE' ? item.issRate : item.icmsRate;
  return decimalOrZero(main).plus(decimalOrZero(item.pisRate)).plus(decimalOrZero(item.cofinsRate));
}

/**
 * Unit cost of an NF-e item: invoice price minus discount plus freight/insurance/other,
 * plus IPI and ICMS-ST when the user chooses to add them (they are paid to the supplier and not recovered).
 */
export function invoiceCost(item: ImportItem, options: { includeIpi: boolean; includeSt: boolean }) {
  if (!item.invoiceUnitPrice || !item.extras) return item.costPrice;
  let cost = decimalOrZero(item.invoiceUnitPrice)
    .minus(decimalOrZero(item.extras.discount))
    .plus(decimalOrZero(item.extras.freight));
  if (options.includeIpi) cost = cost.plus(decimalOrZero(item.extras.ipi));
  if (options.includeSt) cost = cost.plus(decimalOrZero(item.extras.stTax));
  return roundDecimal(Decimal.max(cost, 0), 4);
}

/**
 * Sale price from cost and margin.
 * - markup: cost × (1 + margin)
 * - margin: cost ÷ (1 − (margin + sale taxes)), so margin is what remains after taxes.
 * Returns undefined when it cannot be computed (no cost, or margin + taxes reaching 100%).
 */
export function salePrice(item: ImportItem, method: PricingMethod) {
  const cost = toDecimal(item.costPrice);
  const margin = toDecimal(item.marginPercent);
  if (!cost || margin === null || !isFilled(item.marginPercent)) return undefined;
  const rate = new Decimal(margin).div(100);
  if (method === 'markup') return roundDecimal(new Decimal(cost).times(rate.plus(1)));
  const divisor = new Decimal(1).minus(rate).minus(saleTaxRate(item).div(100));
  if (divisor.lessThanOrEqualTo(0)) return undefined;
  return roundDecimal(new Decimal(cost).div(divisor));
}

/** Margin implied by a typed sale price, so the table stays consistent when the user edits the price. */
export function impliedMargin(item: ImportItem, method: PricingMethod) {
  const cost = toDecimal(item.costPrice);
  const price = toDecimal(item.basePrice);
  if (!cost || !price || new Decimal(cost).isZero() || new Decimal(price).isZero()) return undefined;
  if (method === 'markup') return roundDecimal(new Decimal(price).div(cost).minus(1).times(100));
  return roundDecimal(new Decimal(1).minus(new Decimal(cost).div(price)).times(100).minus(saleTaxRate(item)));
}

/** Recalculates the sale price unless the user typed it. */
export function withPrice(item: ImportItem, method: PricingMethod): ImportItem {
  if (item.manualPrice) return item;
  const price = salePrice(item, method);
  return price === undefined ? item : { ...item, basePrice: price };
}
