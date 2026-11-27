'use client';
import { useRef } from 'react';
import { cn } from '@/utils';
import type { DateRange } from '../core/date-range-types';
import { monthDays, shiftDate } from '../utils/calendar';
export function CalendarMonth({
  month,
  range,
  onSelect,
  hovered,
  onHover,
}: {
  month: string;
  range: DateRange;
  onSelect: (value: string) => void;
  hovered: string;
  onHover: (value: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const title = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(month + '-01T12:00:00Z'));
  const preview = range.endDate || hovered;
  return (
    <section className="min-w-0" aria-label={title}>
      <h3 className="mb-3 text-center text-sm font-semibold capitalize">{title}</h3>
      <div className="mb-2 grid grid-cols-7 text-center text-[11px] text-muted-foreground">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div ref={root} className="grid grid-cols-7 gap-y-1">
        {monthDays(month).map((day, index) => {
          if (!day) return <span key={'blank-' + index} />;
          const selected = day === range.startDate || day === range.endDate;
          const between =
            range.startDate &&
            preview &&
            day >= [range.startDate, preview].sort()[0] &&
            day <= [range.startDate, preview].sort()[1];
          return (
            <button
              key={day}
              type="button"
              aria-label={new Intl.DateTimeFormat('pt-BR', {
                dateStyle: 'full',
                timeZone: 'UTC',
              }).format(new Date(day + 'T12:00:00Z'))}
              aria-pressed={selected}
              data-date={day}
              onClick={() => onSelect(day)}
              onMouseEnter={() => onHover(day)}
              onMouseLeave={() => onHover('')}
              onKeyDown={(event) => {
                const delta = (
                  { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 } as Record<
                    string,
                    number
                  >
                )[event.key];
                if (delta) {
                  event.preventDefault();
                  root.current
                    ?.querySelector<HTMLButtonElement>(`[data-date="${shiftDate(day, delta)}"]`)
                    ?.focus();
                }
              }}
              className={cn(
                'grid min-h-9 min-w-0 place-items-center rounded-full text-xs transition-colors hover:bg-accent hover:text-accent-foreground',
                between && 'bg-accent/60',
                selected && 'bg-primary text-primary-foreground',
              )}
            >
              {Number(day.slice(-2))}
            </button>
          );
        })}
      </div>
    </section>
  );
}
