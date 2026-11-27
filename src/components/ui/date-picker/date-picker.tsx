'use client';
import { useId, useState, type ComponentPropsWithoutRef } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/utils';
import { inputClassName } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { CalendarMonth, formatCivilDate, isCivilDate, shiftMonth } from '@/components/ui/calendar';

export type DatePickerProps = Omit<
  ComponentPropsWithoutRef<'button'>,
  'value' | 'onChange' | 'name'
> & {
  value: string;
  onValueChange: (value: string) => void;
  name?: string;
  required?: boolean;
  placeholder?: string;
};

export function DatePicker({
  value,
  onValueChange,
  name,
  required,
  placeholder = 'Selecionar data',
  className,
  disabled,
  ...props
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const calendarId = useId();
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return isCivilDate(value)
      ? value.slice(0, 7)
      : `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  });
  function changeOpen(next: boolean) {
    if (next && isCivilDate(value)) setMonth(value.slice(0, 7));
    setOpen(next);
  }
  return (
    <Popover open={open} onOpenChange={changeOpen}>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      <Popover.Trigger asChild>
        <button
          {...props}
          type="button"
          disabled={disabled}
          role="combobox"
          aria-expanded={open}
          aria-controls={calendarId}
          aria-haspopup="dialog"
          aria-required={required || undefined}
          className={cn(
            inputClassName,
            'flex items-center justify-between gap-3 text-left read-only:bg-card',
            className,
          )}
        >
          <span className={cn('truncate', !value && 'text-muted-foreground')}>
            {isCivilDate(value) ? formatCivilDate(value) : placeholder}
          </span>
          <CalendarDays size={18} className="shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>
      </Popover.Trigger>
      <Popover.Content
        id={calendarId}
        aria-label="Escolher data"
        align="start"
        onOpenAutoFocus={(event) => {
          const content = event.currentTarget;
          if (content instanceof HTMLElement) {
            const selected = content.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
            if (selected) {
              event.preventDefault();
              selected.focus();
            }
          }
        }}
      >
        <div className="w-[min(320px,calc(100vw-24px))] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Mês anterior"
              onClick={() => setMonth(shiftMonth(month, -1))}
            >
              <ChevronLeft size={16} />
            </Button>
            <span className="text-xs text-muted-foreground">Escolha uma data</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Próximo mês"
              onClick={() => setMonth(shiftMonth(month, 1))}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
          <CalendarMonth
            month={month}
            range={{ startDate: value, endDate: value }}
            hovered=""
            onHover={() => {}}
            onSelect={(day) => {
              onValueChange(day);
              setOpen(false);
            }}
          />
          {!required && value && (
            <div className="mt-3 flex justify-end border-t border-border/50 pt-3">
              <Button
                type="button"
                variant="ghost"
                size="small"
                onClick={() => {
                  onValueChange('');
                  setOpen(false);
                }}
              >
                Limpar data
              </Button>
            </div>
          )}
        </div>
      </Popover.Content>
    </Popover>
  );
}
