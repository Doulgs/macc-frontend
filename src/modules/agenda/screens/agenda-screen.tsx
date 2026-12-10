'use client';

import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import styles from './agenda-screen.module.css';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { formatCivilDate } from '@/components/ui/calendar';
import { useWorkspace } from '@/contexts/workspace';
import { civilDate } from '@/utils';
import {
  agendaViews,
  civilDay,
  clockTime,
  fullDate,
  isWeekday,
  minutes,
  monthLabel,
  movePeriod,
  timedDays,
  type AgendaItem,
  type AgendaView,
  type TaskStatus,
} from '../agenda-model';
import { useAgendaStorage } from '../agenda-storage';
import { MonthCalendar, Schedule, TimeCalendar, YearCalendar } from '../components/agenda-calendar';
import { AgendaEditor } from '../components/agenda-editor';
import { AgendaMenu, type AgendaFilters } from '../components/agenda-menu';
import { TaskBoard } from '../components/task-board';

export function AgendaScreen() {
  const { workspace, session } = useWorkspace();
  const scope = JSON.stringify([session.account.id, workspace.id, session.user.id]);
  return <AgendaWorkspace key={scope} scope={scope} timezone={workspace.timezone} />;
}

function AgendaWorkspace({ scope, timezone }: { scope: string; timezone: string }) {
  const [clock, setClock] = useState<Date>();
  const [browsedDate, setBrowsedDate] = useState<string>();
  const [view, setView] = useState<AgendaView>('month');
  const [board, setBoard] = useState(false);
  const [editor, setEditor] = useState<AgendaItem>();
  const [moveError, setMoveError] = useState(false);
  const [filters, setFilters] = useState<AgendaFilters>({
    weekends: true,
    declined: true,
    completed: true,
  });
  const { items, error, update } = useAgendaStorage(scope);

  useEffect(() => {
    const tick = () => setClock(new Date());
    const initial = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 15_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (board || editor) return;
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (event.target instanceof Element &&
          event.target.closest(
            'input, textarea, select, [contenteditable], [role="menu"], [role="dialog"]',
          ))
      )
        return;
      const option = agendaViews.find(([, , shortcut]) => shortcut === event.key.toUpperCase());
      if (!option) return;
      event.preventDefault();
      setView(option[0]);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [board, editor]);

  const today = civilDate(clock ?? new Date(), timezone);
  const anchor = browsedDate ?? today;
  const month = anchor.slice(0, 7);
  const year = anchor.slice(0, 4);
  const days = timedDays(anchor, view, filters.weekends);
  const period =
    view === 'year'
      ? year
      : view === 'day'
        ? fullDate.format(civilDay(anchor))
        : view === 'week' || view === 'fourDays'
          ? formatCivilDate(days[0]) + ' – ' + formatCivilDate(days[days.length - 1])
          : monthLabel(month + '-01') + ' de ' + year;
  const clockFormat = new Intl.DateTimeFormat('pt-BR', {
    timeZone: timezone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  });
  const itemsByDate = new Map<string, AgendaItem[]>();
  for (const item of items) {
    if (
      !item.date ||
      (!filters.weekends && view !== 'day' && !isWeekday(item.date)) ||
      (!filters.declined && item.kind === 'event' && item.status === 'Recusado') ||
      (!filters.completed && item.kind === 'task' && item.status === 'Concluídas')
    )
      continue;
    const entries = itemsByDate.get(item.date) ?? [];
    entries.push(item);
    itemsByDate.set(item.date, entries);
  }
  for (const entries of itemsByDate.values()) {
    entries.sort((a, b) =>
      (a.kind === 'event' && !a.allDay ? a.start : '').localeCompare(
        b.kind === 'event' && !b.allDay ? b.start : '',
      ),
    );
  }

  function addEvent(date: string, minute?: number, allDay = false) {
    const start = minute ?? 9 * 60;
    setEditor({
      id: '',
      kind: 'event',
      title: '',
      date,
      status: 'Confirmado',
      allDay,
      start: clockTime(start),
      end: clockTime(Math.min(start + 60, 1439)),
      location: '',
    });
  }

  function addTask(status: TaskStatus) {
    setEditor({ id: '', kind: 'task', title: '', date: '', status });
  }

  const calendarProps = { today, itemsByDate, onOpen: setEditor, onAdd: addEvent };

  function deleteItem(item: AgendaItem) {
    if (!update(item, true)) throw new Error('Não foi possível excluir o item da agenda.');
  }

  return (
    <section aria-labelledby="agenda-title" className="min-w-0">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p
            aria-live="polite"
            className="mb-1 text-xs font-medium text-muted-foreground first-letter:uppercase sm:text-sm"
          >
            {period}
          </p>
          <div className="flex items-center gap-3">
            <h1 id="agenda-title" className="text-2xl font-semibold sm:text-3xl">
              {board ? 'Tarefas' : 'Calendário'}
            </h1>
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <button
              type="button"
              className="rounded-sm text-xs font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring sm:text-sm"
              onClick={() => setBoard(!board)}
            >
              {board ? 'Calendário' : 'Tarefas'}
            </button>
          </div>
        </div>
        {!board && (
          <div
            role="group"
            aria-label="Controles da agenda"
            className={styles.toolbar + ' flex flex-wrap items-center gap-2'}
          >
            <Button onClick={() => setBrowsedDate(undefined)}>Hoje</Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Período anterior"
              onClick={() => setBrowsedDate(movePeriod(anchor, view, -1, filters.weekends))}
            >
              <ChevronLeft size={18} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Próximo período"
              onClick={() => setBrowsedDate(movePeriod(anchor, view, 1, filters.weekends))}
            >
              <ChevronRight size={18} />
            </Button>
            <AgendaMenu
              view={view}
              filters={filters}
              onView={setView}
              onFilter={(key, checked) => setFilters({ ...filters, [key]: checked })}
            />
            <Button variant="outline" onClick={() => addEvent(anchor)}>
              <Plus size={16} /> Evento
            </Button>
          </div>
        )}
      </header>
      {(error || moveError) && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {error ?? 'Não foi possível atualizar a tarefa.'}
        </p>
      )}
      {board ? (
        <TaskBoard
          tasks={items.filter((item) => item.kind === 'task')}
          onOpen={setEditor}
          onAdd={addTask}
          onDelete={deleteItem}
          onMove={(task, status) => setMoveError(!update({ ...task, status }))}
        />
      ) : view === 'month' ? (
        <MonthCalendar {...calendarProps} month={month} weekends={filters.weekends} />
      ) : view === 'year' ? (
        <YearCalendar
          {...calendarProps}
          year={year}
          weekends={filters.weekends}
          onDay={(day) => {
            setBrowsedDate(day);
            setView('day');
          }}
        />
      ) : view === 'schedule' ? (
        <Schedule month={month} itemsByDate={itemsByDate} onOpen={setEditor} onDelete={deleteItem} />
      ) : (
        <TimeCalendar
          {...calendarProps}
          days={days}
          timezone={timezone}
          now={minutes(clockFormat.format(clock ?? new Date()))}
          onAdd={(date, minute) => addEvent(date, minute, minute === undefined)}
        />
      )}
      {editor && (
        <AgendaEditor item={editor} onClose={() => setEditor(undefined)} onSave={update} />
      )}
    </section>
  );
}
