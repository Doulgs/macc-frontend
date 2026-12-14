import Decimal from 'decimal.js';

export type InputMask = 'decimal' | 'money';

export function decimalDraft(value: string) {
  const clean = value.replace(/[^\d,.-]/g, '');
  const negative = clean.startsWith('-') ? '-' : '';
  const unsigned = clean.replaceAll('-', '');
  const separator = unsigned.includes(',') ? ',' : '.';
  const [integer, ...fraction] = unsigned.split(separator);
  const digits = integer.replaceAll('.', '');
  return negative + (fraction.length
    ? (digits || '0') + ',' + fraction.join('').replaceAll('.', '').slice(0, 4)
    : digits);
}

const groupThousands = (integer: string) => integer.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

export function groupDecimalDraft(draft: string) {
  const [integer, fraction] = draft.split(',');
  return groupThousands(integer) + (fraction === undefined ? '' : ',' + fraction);
}

export function displayMaskedValue(
  value: string | number,
  masc: InputMask,
  editing: boolean,
  decimalPlaces = 2,
) {
  const draft = decimalDraft(String(value));
  if (editing || !/\d/.test(draft)) return groupDecimalDraft(draft);
  const decimal = new Decimal(draft.replace(/,$/, '').replace(',', '.'));
  const formatted = masc === 'money'
    ? decimal.toFixed(decimalPlaces)
    : decimal.toDecimalPlaces(decimalPlaces).toFixed();
  const [integer, fraction] = formatted.split('.');
  const grouped = groupThousands(integer);
  return fraction ? grouped + ',' + fraction : grouped;
}
