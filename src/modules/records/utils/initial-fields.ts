import { civilDate } from '@/utils';
import { type FieldSpec } from '../types/resource-definitions.types';

import { type Payload } from '../types/resource-form.types';

export function initialFields(
  fields: FieldSpec[],
  row: Payload | undefined,
  timezone: string,
  prefix = '',
) {
  return Object.fromEntries(
    fields.map((field) => {
      const value = row?.[field.key];
      return [
        prefix + field.key,
        typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
          ? String(value).slice(0, field.type === 'date' ? 10 : undefined)
          : field.default === 'today'
            ? civilDate(new Date(), timezone)
            : String(field.default ?? ''),
      ];
    }),
  );
}
