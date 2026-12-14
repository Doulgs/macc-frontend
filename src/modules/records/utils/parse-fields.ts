import Decimal from 'decimal.js';
import { z } from 'zod';
import { decimalInput } from '@/utils';
import { type FieldSpec } from '../types/resource-definitions.types';

import { type InputValue } from '../types/resource-form.types';

export function parseFields(
  fields: FieldSpec[],
  values: Record<string, string>,
  prefix: string,
  errors: Record<string, string>,
) {
  const payload: Record<string, InputValue> = {};
  for (const field of fields) {
    const name = prefix + field.key;
    const value = (values[name] ?? '').trim();
    if (!value) {
      if (field.required) errors[name] = 'Preencha este campo.';
      continue;
    }
    if (field.type === 'amount') {
      const amount = decimalInput(value);
      if (!amount || !/^-?\d{1,16}(?:\.\d{1,4})?$/.test(amount))
        errors[name] = 'Informe um valor decimal válido.';
      else if (field.min !== undefined && new Decimal(amount).lessThan(field.min))
        errors[name] = 'Valor mínimo: ' + field.min;
      else if (field.min === undefined && new Decimal(amount).isNegative() && field.key !== 'initialBalance')
        errors[name] = 'Informe um valor positivo.';
      else if (new Decimal(amount).isZero() && !field.zero)
        errors[name] = 'Informe um valor maior que zero.';
      else if (field.max !== undefined && new Decimal(amount).greaterThan(field.max))
        errors[name] = 'Valor máximo: ' + field.max;
      else payload[field.key] = amount;
      continue;
    }
    if (field.type === 'number') {
      const number = Number(value);
      if (
        !Number.isSafeInteger(number) ||
        number < (field.min ?? 0) ||
        number > (field.max ?? 1_000_000)
      )
        errors[name] = 'Informe um número dentro do intervalo.';
      else payload[field.key] = number;
      continue;
    }
    if (field.type === 'email' && !z.email().safeParse(value).success)
      errors[name] = 'Informe um e-mail válido.';
    else if (field.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(value))
      errors[name] = 'Informe uma data válida.';
    else if (field.options && !field.options.some((option) => option.value === value))
      errors[name] = 'Selecione uma opção válida.';
    else payload[field.key] = value;
  }
  return payload;
}
