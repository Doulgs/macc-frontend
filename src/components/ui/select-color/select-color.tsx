'use client';
import { useState } from 'react';
import { Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { ColorContent } from './parts/color-content';
import type { SelectColorProps } from './core/color-types';
import { normalizeHex } from './utils/color';
export function SelectColor({
  label = 'Selecionar cor',
  disabled,
  name,
  ...props
}: SelectColorProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <Button type="button" variant="outline" aria-label={label} disabled={disabled}>
            <span
              className="size-5 shrink-0 rounded-full bg-[var(--selected-color)]"
              style={
                {
                  '--selected-color': normalizeHex(props.value) || 'var(--primary)',
                } as React.CSSProperties
              }
            />
            <Palette size={16} />
            <span>{props.value || label}</span>
          </Button>
        </Popover.Trigger>
        <Popover.Content align="start">
          <ColorContent {...props} onClose={() => setOpen(false)} />
        </Popover.Content>
      </Popover>
      {name && <input type="hidden" name={name} value={props.value} disabled={disabled} />}
    </>
  );
}
