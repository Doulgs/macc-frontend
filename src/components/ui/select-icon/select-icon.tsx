'use client';
import { useState } from 'react';
import { Shapes } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { iconOptions } from './core/icon-options';
import { IconContent } from './parts/icon-content';
import type { SelectIconProps } from './core/icon-types';
export function SelectIcon({
  label = 'Selecionar ícone',
  disabled,
  iconOnly = false,
  name,
  ...props
}: SelectIconProps) {
  const [open, setOpen] = useState(false);
  const selected = iconOptions.find((option) => option.value === props.value);
  const Icon = selected?.Icon ?? Shapes;
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <Button type="button" variant={iconOnly ? "ghost" : "outline"} size={iconOnly ? "icon" : undefined} aria-label={label} title={iconOnly ? label : undefined} disabled={disabled}>
            {iconOnly ? <Shapes size={18} aria-hidden="true" /> : <Icon size={18} aria-hidden="true" />}
            {!iconOnly && <span>{selected?.label || label}</span>}
          </Button>
        </Popover.Trigger>
        <Popover.Content align="start" className="border border-border">
          <IconContent {...props} onClose={() => setOpen(false)} />
        </Popover.Content>
      </Popover>
      {name && <input type="hidden" name={name} value={props.value} disabled={disabled} />}
    </>
  );
}
