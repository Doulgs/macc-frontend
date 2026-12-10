'use client';
import { List } from '@/components/ui/list';

import { useEffect, useRef, type CSSProperties } from 'react';
import { Pencil, CalendarDays, CircleCheck } from 'lucide-react';
import { formatCivilDate, shiftMonth } from '@/components/ui/calendar';
import { cn } from '@/utils';
import {
  civilDay,
  clockTime,
  fullDate,
  isWeekday,
  itemTime,
  layoutEvents,
  monthLabel,
  monthWeeks,
  weekdays,
  type AgendaItem,
} from '../agenda-model';

type CalendarProps = {
  today: string;
  itemsByDate: Map<string, AgendaItem[]>;
  onOpen: (item: AgendaItem) => void;
  onAdd: (day: string, minute?: number) => void;
};

function eventColor(item: AgendaItem) {
  if (item.kind === 'task') return 'border-primary/35 bg-surface-subtle text-foreground';
  if (item.status === 'Ocupado') return 'border-primary/50 bg-accent text-accent-foreground';
  if (item.status === 'Recusado')
    return 'border-dashed border-border bg-muted text-muted-foreground line-through';
  return 'border-primary/40 bg-primary/15 text-foreground';
}

function ItemChip({ item, onOpen }: { item: AgendaItem; onOpen: CalendarProps['onOpen'] }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      title={item.title}
      className={cn(
        'flex w-full min-w-0 items-center gap-1 truncate rounded-md border px-1.5 py-1 text-left text-xs focus-visible:outline-2 focus-visible:outline-ring',
        eventColor(item),
      )}
    >
      {item.kind === 'task' && <CircleCheck className="size-3 shrink-0" />}
      {item.kind === 'event' && !item.allDay && (
        <span className="hidden shrink-0 lg:inline">{item.start}</span>
      )}
      <span className="truncate">{item.title}</span>
    </button>
  );
}

const weekdayHeader = 'text-center text-xs font-semibold text-muted-foreground uppercase';
const calendarHeader = 'bg-surface-subtle';
const dayButton =
  'ml-auto mb-1 grid size-7 place-items-center rounded-full text-xs font-semibold hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-ring';
const todayButton =
  'bg-primary text-primary-foreground hover:bg-primary/85 dark:bg-[#0A6B5C] dark:text-white';

function WeekdayLabel({ labels: [label, short] }: { labels: string[] }) {
  return (
    <>
      <span className="lg:hidden">{short}</span>
      <span className="hidden lg:inline">{label}</span>
    </>
  );
}

export function MonthCalendar({
  month,
  weekends,
  today,
  itemsByDate,
  onOpen,
  onAdd,
}: CalendarProps & {
  month: string;
  weekends: boolean;
}) {
  const weeks = monthWeeks(month);
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <table
        aria-labelledby="agenda-title"
        className="h-[max(32rem,calc(100svh-var(--header-height)-10rem))] w-full table-fixed border-collapse"
      >
        <thead className={calendarHeader}>
          <tr className="h-10">
            {(weekends ? weekdays : weekdays.slice(1, -1)).map((labels) => (
              <th key={labels[0]} scope="col" abbr={labels[0]} className={weekdayHeader}>
                <WeekdayLabel labels={labels} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]}>
              {week
                .filter((day) => weekends || isWeekday(day))
                .map((day) => (
                  <td
                    key={day}
                    className={cn(
                      'border-t border-r border-border p-1 align-top last:border-r-0 sm:p-2',
                      day === today
                        ? 'bg-accent/50 dark:bg-accent'
                        : !day.startsWith(month) && 'bg-surface-subtle text-muted-foreground',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onAdd(day)}
                      aria-label={'Novo evento em ' + fullDate.format(civilDay(day))}
                      className={cn(dayButton, day === today && todayButton)}
                    >
                      <time dateTime={day} aria-current={day === today ? 'date' : undefined}>
                        {Number(day.slice(-2))}
                      </time>
                    </button>
                    <div className="space-y-1">
                      {itemsByDate.get(day)?.map((item) => (
                        <ItemChip key={item.id} item={item} onOpen={onOpen} />
                      ))}
                    </div>
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const hourHeight = 56;
const hours = Array.from({ length: 24 }, (_, hour) => hour * 60);

export function TimeCalendar({
  days,
  today,
  now,
  timezone,
  itemsByDate,
  onAdd,
  onOpen,
}: CalendarProps & {
  days: string[];
  now: number;
  timezone: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 7 * hourHeight;
  }, []);
  const grid = {
    gridTemplateColumns: '3.75rem repeat(' + days.length + ', minmax(0, 1fr))',
    minWidth: days.length > 1 ? 60 + days.length * 76 : undefined,
  };

  return (
    <div
      ref={scroller}
      aria-label="Grade de horários"
      tabIndex={0}
      className="max-h-[max(28rem,calc(100svh-var(--header-height)-10rem))] overflow-auto rounded-2xl border border-border bg-card"
    >
      <div className="sticky top-0 z-20">
        <div
          className={cn('grid h-10 items-center border-b border-border', calendarHeader)}
          style={grid}
        >
          <span
            title={timezone}
            className="text-center text-[10px] font-medium text-muted-foreground"
          >
            {timezone.split('/').at(-1)?.replaceAll('_', ' ')}
          </span>
          {days.map((day) => (
            <span key={day} className={weekdayHeader}>
              <WeekdayLabel labels={weekdays[civilDay(day).getUTCDay()]} />
            </span>
          ))}
        </div>
        <div className="grid border-b border-border bg-card" style={grid}>
          <div className="self-center px-1 text-center text-[10px] font-semibold text-muted-foreground">
            Dia inteiro
          </div>
          {days.map((day) => (
            <div
              key={day}
              className={cn(
                'min-w-0 border-l border-border p-1 sm:p-2',
                day === today && 'bg-accent/50 dark:bg-accent',
              )}
            >
              <button
                type="button"
                onClick={() => onAdd(day)}
                aria-label={'Novo evento de dia inteiro em ' + fullDate.format(civilDay(day))}
                className={cn(dayButton, day === today && todayButton)}
              >
                <time dateTime={day} aria-current={day === today ? 'date' : undefined}>
                  {Number(day.slice(-2))}
                </time>
              </button>
              <div className="space-y-1">
                {itemsByDate
                  .get(day)
                  ?.filter((item) => item.kind === 'task' || item.allDay)
                  .map((item) => (
                    <ItemChip key={item.id} item={item} onOpen={onOpen} />
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="grid" style={grid}>
        <div className="bg-surface-subtle text-center text-[11px] tabular-nums text-muted-foreground">
          {hours.map((minute) => (
            <div key={minute} className="pt-1" style={{ height: hourHeight }}>
              {clockTime(minute)}
            </div>
          ))}
        </div>
        {days.map((day) => (
          <div key={day} className="relative border-l border-border">
            {hours.map((minute) => (
              <button
                key={minute}
                type="button"
                style={{ height: hourHeight }}
                aria-label={'Novo evento, ' + formatCivilDate(day) + ', ' + clockTime(minute)}
                className="block w-full border-b border-border hover:bg-accent/50 dark:hover:bg-accent focus-visible:relative focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                onClick={() => onAdd(day, minute)}
              />
            ))}
            {layoutEvents(itemsByDate.get(day) ?? []).map(({ item, start, end, lane, lanes }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpen(item)}
                title={[item.title, itemTime(item), item.location].filter(Boolean).join(' · ')}
                style={{
                  top: (start * hourHeight) / 60,
                  height: ((end - start) * hourHeight) / 60,
                  left: 'calc(' + (lane * 100) / lanes + '% + 2px)',
                  width: 'calc(' + 100 / lanes + '% - 4px)',
                }}
                className={cn(
                  'absolute z-10 flex flex-col items-start overflow-hidden rounded-md border px-1 text-left text-xs leading-tight focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-ring',
                  eventColor(item),
                )}
              >
                <strong className="w-full truncate">{item.title}</strong>
                <span className="w-full truncate tabular-nums">{itemTime(item)}</span>
                {item.location && <span className="w-full truncate">{item.location}</span>}
              </button>
            ))}
            {day === today && (
              <div
                role="img"
                aria-label={'Hora atual: ' + clockTime(now)}
                style={{ top: (now * hourHeight) / 60 }}
                className="pointer-events-none absolute inset-x-0 z-20 h-0.5 bg-danger before:absolute before:top-1/2 before:left-0 before:size-2 before:-translate-y-1/2 before:rounded-full before:bg-danger"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function YearCalendar({
  year,
  weekends,
  today,
  itemsByDate,
  onDay,
}: {
  year: string;
  weekends: boolean;
  today: string;
  itemsByDate: CalendarProps['itemsByDate'];
  onDay: (day: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {Array.from({ length: 12 }, (_, index) => shiftMonth(year + '-01', index)).map((month) => (
        <section key={month} className="rounded-2xl border border-border bg-card p-3">
          <h2 className="mb-2 text-sm font-semibold">{monthLabel(month + '-01')}</h2>
          <div
            className="grid text-center"
            style={
              {
                gridTemplateColumns: 'repeat(' + (weekends ? 7 : 5) + ', minmax(0, 1fr))',
              } as CSSProperties
            }
          >
            {(weekends ? weekdays : weekdays.slice(1, -1)).map(([day, label]) => (
              <span key={day} className="text-[10px] text-muted-foreground">
                {label}
              </span>
            ))}
            {monthWeeks(month)
              .flat()
              .filter((day) => weekends || isWeekday(day))
              .map((day) =>
                day.startsWith(month) ? (
                  <button
                    key={day}
                    type="button"
                    onClick={() => onDay(day)}
                    aria-label={
                      fullDate.format(civilDay(day)) + (itemsByDate.has(day) ? ', com itens' : '')
                    }
                    aria-current={day === today ? 'date' : undefined}
                    className={cn(
                      'relative mx-auto size-7 rounded-full text-xs hover:bg-accent',
                      day === today && 'bg-primary text-primary-foreground hover:bg-primary/85',
                      itemsByDate.has(day) &&
                        'after:absolute after:bottom-0.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-current',
                    )}
                  >
                    {Number(day.slice(-2))}
                  </button>
                ) : (
                  <span key={day} />
                ),
              )}
          </div>
        </section>
      ))}
    </div>
  );
}

export function Schedule({
  month,
  itemsByDate,
  onOpen,
  onDelete,
}: {
  month: string;
  itemsByDate: CalendarProps['itemsByDate'];
  onOpen: CalendarProps['onOpen'];
  onDelete: (item: AgendaItem) => void;
}) {
  const days = [...itemsByDate.keys()].filter((day) => day.startsWith(month)).sort();
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {days.length ? (
        days.map((day) => (
          <section
            key={day}
            className="grid gap-2 border-b border-border p-4 last:border-b-0 sm:grid-cols-[13rem_1fr]"
          >
            <h2 className="text-sm font-semibold capitalize">{fullDate.format(civilDay(day))}</h2>
            <ul className="space-y-2">
              {itemsByDate.get(day)?.map((item) => (
                <li key={item.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onOpen(item)}
                    className={cn(
                      'flex min-w-0 flex-1 flex-wrap gap-x-3 rounded-lg border px-3 py-2 text-left text-sm',
                      eventColor(item),
                    )}
                  >
                    <span className="min-w-28 tabular-nums">
                      {item.kind === 'task' ? 'Tarefa' : itemTime(item)}
                    </span>
                    <strong>{item.title}</strong>
                    {item.kind === 'event' && item.location && (
                      <span className="text-muted-foreground">{item.location}</span>
                    )}
                  </button>
                  <List.Actions id={item.id} onDelete={() => onDelete(item)}>
                    <List.Action onSelect={() => onOpen(item)}><Pencil aria-hidden="true" /> Editar</List.Action>
                  </List.Actions>
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <div className="grid min-h-48 place-content-center justify-items-center gap-2 p-6 text-center text-sm text-muted-foreground">
          <CalendarDays size={24} /> Nenhum evento ou tarefa neste mês.
        </div>
      )}
    </div>
  );
}
