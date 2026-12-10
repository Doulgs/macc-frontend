'use client';
import { useState } from 'react';
import { Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { ColorContent } from './parts/color-content';
import type { SelectColorProps } from './core/color-types';
import { normalizeHex } from './utils/color';
export function ColorPicker({
  label = 'Selecionar cor',
  disabled,
  iconOnly = false,
  name,
  id,
  ...props
}: SelectColorProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <Button id={id} type="button" variant={iconOnly ? "ghost" : "outline"} size={iconOnly ? "icon" : undefined} aria-label={label} title={iconOnly ? label : undefined} disabled={disabled}>
            {!iconOnly && <span
              className="size-5 shrink-0 rounded-full bg-[var(--selected-color)]"
              style={
                {
                  '--selected-color': normalizeHex(props.value) || 'var(--primary)',
                } as React.CSSProperties
              }
            />}
            <Palette size={18} aria-hidden="true" />
            {!iconOnly && <span>{props.value || label}</span>}
          </Button>
        </Popover.Trigger>
        <Popover.Content align="start" className="border border-border">
          <ColorContent {...props} onClose={() => setOpen(false)} />
        </Popover.Content>
      </Popover>
      {name && <input type="hidden" name={name} value={props.value} disabled={disabled} />}
    </>
  );
}
