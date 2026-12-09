import { isCivilDate, monthDays, shiftDate, shiftMonth } from '@/components/ui/calendar';
import { z } from 'zod';

export const agendaViews = [
  ['day', 'Dia', 'D'],
  ['week', 'Semana', 'W'],
  ['month', 'Mês', 'M'],
  ['year', 'Ano', 'Y'],
  ['schedule', 'Programação', 'A'],
  ['fourDays', '4 dias', 'X'],
] as const;
export type AgendaView = (typeof agendaViews)[number][0];

export const taskStatuses = ['Backlog', 'Em andamento', 'Concluídas'] as const;
export type TaskStatus = (typeof taskStatuses)[number];
export const eventStatuses = ['Confirmado', 'Ocupado', 'Recusado'] as const;
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const agendaItemSchema = z.discriminatedUnion('kind', [
  z.object({
    id: z.string(),
    kind: z.literal('event'),
    title: z.string().trim().min(1).max(160),
    date: z.string().refine(isCivilDate),
    start: time,
    end: time,
    allDay: z.boolean(),
    location: z.string().max(200),
    status: z.enum(eventStatuses),
  }),
  z.object({
    id: z.string(),
    kind: z.literal('task'),
    title: z.string().trim().min(1).max(160),
    date: z.string().refine((date) => date === '' || isCivilDate(date)),
    status: z.enum(taskStatuses),
  }),
]);
export type AgendaItem = z.infer<typeof agendaItemSchema>;

export const weekdays = [
  ['Domingo', 'Dom'],
  ['Segunda', 'Seg'],
  ['Terça', 'Ter'],
  ['Quarta', 'Qua'],
  ['Quinta', 'Qui'],
  ['Sexta', 'Sex'],
  ['Sábado', 'Sáb'],
];
const monthFormat = new Intl.DateTimeFormat('pt-BR', { month: 'long', timeZone: 'UTC' });
export const fullDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full', timeZone: 'UTC' });

export function civilDay(date: string) {
  return new Date(date + 'T12:00:00Z');
}
export function monthLabel(date: string) {
  const month = monthFormat.format(civilDay(date));
  return month[0].toUpperCase() + month.slice(1);
}
export function isWeekday(date: string) {
  const weekday = civilDay(date).getUTCDay();
  return weekday > 0 && weekday < 6;
}
export function monthWeeks(month: string) {
  const days = monthDays(month);
  const first = month + '-01';
  const offset = days.indexOf(first);
  return Array.from({ length: Math.ceil(days.length / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => shiftDate(first, week * 7 + day - offset)),
  );
}
export function timedDays(anchor: string, view: AgendaView, weekends: boolean) {
  if (view === 'day') return [anchor];
  if (view === 'week') {
    const weekday = civilDay(anchor).getUTCDay();
    return Array.from({ length: 7 }, (_, index) => shiftDate(anchor, index - weekday)).filter(
      (day) => weekends || isWeekday(day),
    );
  }
  return Array.from({ length: 7 }, (_, index) => shiftDate(anchor, index))
    .filter((day) => weekends || isWeekday(day))
    .slice(0, 4);
}
export function movePeriod(anchor: string, view: AgendaView, step: number, weekends: boolean) {
  if (view === 'day') return shiftDate(anchor, step);
  if (view === 'week') return shiftDate(anchor, step * 7);
  if (view === 'fourDays') {
    let day = timedDays(anchor, view, weekends)[0];
    for (let count = 0; count < 4;) {
      day = shiftDate(day, step);
      if (weekends || isWeekday(day)) count++;
    }
    return day;
  }
  return shiftMonth(anchor.slice(0, 7), view === 'year' ? step * 12 : step) + '-01';
}
export function minutes(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}
export function clockTime(minute: number) {
  return (
    String(Math.floor(minute / 60)).padStart(2, '0') + ':' + String(minute % 60).padStart(2, '0')
  );
}
export function itemTime(item: AgendaItem) {
  return item.kind === 'event' && !item.allDay ? item.start + ' – ' + item.end : 'Dia inteiro';
}
export function layoutEvents(items: AgendaItem[]) {
  const events = items
    .flatMap((item) =>
      item.kind === 'event' && !item.allDay
        ? [{ item, start: minutes(item.start), end: minutes(item.end), lane: 0, lanes: 1 }]
        : [],
    )
    .sort((a, b) => a.start - b.start || b.end - a.end);
  let group: typeof events = [];
  let laneEnds: number[] = [];
  function finishGroup() {
    for (const event of group) event.lanes = laneEnds.length;
    group = [];
    laneEnds = [];
  }
  for (const event of events) {
    if (laneEnds.every((end) => end <= event.start)) finishGroup();
    const freeLane = laneEnds.findIndex((end) => end <= event.start);
    event.lane = freeLane < 0 ? laneEnds.length : freeLane;
    laneEnds[event.lane] = event.end;
    group.push(event);
  }
  finishGroup();
  return events;
}
