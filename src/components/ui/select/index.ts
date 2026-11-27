'use client';
import { SelectRoot } from './select';
import { SelectTrigger } from './core/select-trigger';
import { SelectContent } from './parts/select-content';
import { SelectItem } from './parts/select-item';
export const Select = Object.assign(SelectRoot, {
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
});
export { SelectRoot, SelectTrigger, SelectContent, SelectItem };
export { useSelectController } from './hooks/use-select-controller';
export type { SelectProps, SelectOption } from './core/select-types';
