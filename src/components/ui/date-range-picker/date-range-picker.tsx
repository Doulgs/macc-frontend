'use client';
import { useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import type { DateRangePickerProps } from './core/date-range-types';
import { DateRangeContent } from './parts/date-range-content';
import { formatCivilDate } from '@/components/ui/calendar';
export function DateRangePicker({
  label = 'Selecionar período',
  triggerLabel,
  className,
  disabled,
  ...props
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const range = formatCivilDate(props.value.startDate) + ' — ' + formatCivilDate(props.value.endDate);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          className={className}
          disabled={disabled}
          aria-label={label}
          title={triggerLabel ? range : undefined}
        >
          <CalendarDays size={16} />
          <span className="truncate">
            {triggerLabel ?? range}
          </span>
          <ChevronDown size={15} />
        </Button>
      </Popover.Trigger>
      <Popover.Content align="start">
        <DateRangeContent {...props} onClose={() => setOpen(false)} />
      </Popover.Content>
    </Popover>
  );
}
