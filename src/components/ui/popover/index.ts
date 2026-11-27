'use client';
import { Popover as Primitive } from 'radix-ui';
import { PopoverContent } from './parts/popover-content';
export const Popover = Object.assign(Primitive.Root, {
  Trigger: Primitive.Trigger,
  Content: PopoverContent,
  Close: Primitive.Close,
  Anchor: Primitive.Anchor,
});
