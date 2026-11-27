'use client';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterPopover } from '@/components/ui/filter-popover';
import { civilDate, currentMonth } from '@/utils';

export type Period = { startDate: string; endDate: string };

function dateIsValid(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return (
    value >= '1900-01-01' &&
    value <= '2200-12-31' &&
    Number.isFinite(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}
function periodIsValid(start: string, end: string) {
  const interval = Date.parse(end) - Date.parse(start);
  return interval >= 0 && interval <= 365 * 86_400_000;
}
export function resolvePeriod(query: Record<string, unknown>, timezone: string): Period {
  const { startDate, endDate } = query;
  return dateIsValid(startDate) && dateIsValid(endDate) && periodIsValid(startDate, endDate)
    ? { startDate, endDate }
    : currentMonth(timezone);
}

export function PeriodFilters({
  initial,
  timezone,
  extra,
  children,
}: {
  initial: Period;
  timezone: string;
  extra?: { name: string; value: string };
  children?: (value: string, onChange: (value: string) => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <FilterPopover open={open} onOpenChange={setOpen}>
      {open && (
        <PeriodForm
          initial={initial}
          timezone={timezone}
          extra={extra}
          onApply={() => setOpen(false)}
        >
          {children}
        </PeriodForm>
      )}
    </FilterPopover>
  );
}

function PeriodForm({
  initial,
  timezone,
  extra,
  children,
  onApply,
}: {
  initial: Period;
  timezone: string;
  extra?: { name: string; value: string };
  onApply: () => void;
  children?: (value: string, onChange: (value: string) => void) => ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [draft, setDraft] = useState(initial);
  const [selection, setSelection] = useState(extra?.value ?? '');
  const [error, setError] = useState('');
  function apply(period: Period) {
    const { startDate, endDate } = period;
    if (!dateIsValid(startDate) || !dateIsValid(endDate) || !periodIsValid(startDate, endDate)) {
      setError('Escolha datas válidas, em ordem, dentro de um intervalo de até um ano.');
      return;
    }
    setDraft(period);
    setError('');
    router.replace(
      pathname +
        '?' +
        new URLSearchParams({
          ...period,
          ...(extra && selection ? { [extra.name]: selection } : {}),
        }).toString(),
      { scroll: false },
    );
    onApply();
  }
  return (
    <form
      className="period-picker grid grid-cols-2 items-end gap-3 [&>.field:first-child]:col-span-full [&>.field-error]:col-span-full"
      onSubmit={(event) => {
        event.preventDefault();
        apply(draft);
      }}
    >
      <div className="col-span-full">
        <DateRangePicker
          value={draft}
          onValueChange={(period) => {
            setDraft(period);
          }}
          presets={[
            { label: 'Mês atual', value: currentMonth(timezone) },
            {
              label: 'Ano atual',
              value: {
                startDate: civilDate(new Date(), timezone).slice(0, 4) + '-01-01',
                endDate: civilDate(new Date(), timezone).slice(0, 4) + '-12-31',
              },
            },
          ]}
          maxDays={366}
        />
      </div>
      {children && (
        <div className="period-extra col-span-full">{children(selection, setSelection)}</div>
      )}
      <Button variant="outline" size="small">
        <CalendarDays size={15} /> Aplicar
      </Button>
      {error && (
        <small className="field-error text-xs leading-5 text-danger" role="alert">
          {error}
        </small>
      )}
    </form>
  );
}
