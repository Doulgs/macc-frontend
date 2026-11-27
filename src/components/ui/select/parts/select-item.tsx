'use client';
import { Select } from 'radix-ui';
import { Check } from 'lucide-react';
import type { SelectOption } from '../core/select-types';
import { encodeSelectValue } from '../utils/select-values';
import { selectItemClass } from '../core/select-styles';
export function SelectItem({ value, label, disabled }: SelectOption) {
  return (
    <Select.Item className={selectItemClass} value={encodeSelectValue(value)} disabled={disabled}>
      <Select.ItemText>{label}</Select.ItemText>
      <Select.ItemIndicator>
        <Check size={16} aria-hidden="true" />
      </Select.ItemIndicator>
    </Select.Item>
  );
}
