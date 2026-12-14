import Decimal from 'decimal.js';

/**
 * Normalizes a decimal typed in Brazilian or international notation ("1.234,56", "1234.56", "R$ 10", "18%")
 * to "1234.56". Returns '' for an empty value and null when the text is not a number.
 */
export function toDecimal(input: unknown): string | null {
  if (typeof input === 'number') return Number.isFinite(input) ? new Decimal(input).toFixed() : null;
  if (typeof input !== 'string') return '';
  let text = input.replace(/R\$|%|\s/g, '').trim();
  if (!text) return '';
  const comma = text.lastIndexOf(',');
  const dot = text.lastIndexOf('.');
  if (comma >= 0 && dot >= 0) {
    // The last separator is the decimal one.
    text = comma > dot ? text.replace(/\./g, '').replace(',', '.') : text.replace(/,/g, '');
  } else if (comma >= 0) {
    text = text.replace(/\./g, '').replace(',', '.');
  } else if (dot >= 0 && /^-?\d{1,3}(\.\d{3})+$/.test(text) && text.split('.').length > 2) {
    // "1.234.567" can only be thousands.
    text = text.replace(/\./g, '');
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  return new Decimal(text).toFixed();
}

/** Rounds to `places` decimals and drops trailing zeros: "12.50" stays "12.5". */
export function roundDecimal(value: Decimal.Value, places = 2) {
  return new Decimal(value).toDecimalPlaces(places, Decimal.ROUND_HALF_UP).toFixed();
}

export const isFilled = (value: string | undefined) => !!value && value.trim() !== '';

export function decimalOrZero(value: string | undefined) {
  const parsed = toDecimal(value ?? '');
  return parsed ? new Decimal(parsed) : new Decimal(0);
}

export const onlyDigits = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value) : '').replace(/\D/g, '');

/** Displays a decimal string with a comma, for inputs. */
export const displayDecimal = (value: string) => value.replace('.', ',');

export function newKey() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Math.random()).slice(2);
}
