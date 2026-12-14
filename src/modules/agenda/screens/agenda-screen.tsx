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
} from '../agenda-model';
import { useAgendaStorage } from '../agenda-storage';
import { MonthCalendar, Schedule, TimeCalendar, YearCalendar } from '../components/agenda-calendar';
import { AgendaEditor } from '../components/agenda-editor';
import { AgendaMenu, type AgendaFilters } from '../components/agenda-menu';
import { TaskBoard } from '../components/task-board';

export function AgendaScreen({ board = false }: { board?: boolean }) {
  const { workspace, session } = useWorkspace();
  const scope = JSON.stringify([session.account.id, workspace.id, session.user.id]);
  if (board) return <TaskWorkspace key={scope} scope={scope} />;
  return <AgendaWorkspace key={scope} scope={scope} timezone={workspace.timezone} />;
}

function AgendaWorkspace({ scope, timezone }: { scope: string; timezone: string }) {
  const [clock, setClock] = useState<Date>();
  const [browsedDate, setBrowsedDate] = useState<string>();
  const [view, setView] = useState<AgendaView>('month');
  const [editor, setEditor] = useState<AgendaItem>();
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
    if (editor) return;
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
  }, [editor]);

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
          <h1 id="agenda-title" className="text-2xl font-semibold sm:text-3xl">
            Calendário
          </h1>
        </div>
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
      </header>
      {error && <p role="alert" className="mb-4 text-sm text-danger">{error}</p>}
      {view === 'month' ? (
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

function TaskWorkspace({ scope }: { scope: string }) {
  const { items, error, update } = useAgendaStorage(scope);
  const [editor, setEditor] = useState<AgendaItem>();
  const [moveError, setMoveError] = useState(false);

  return (
    <section aria-labelledby="kanban-title" className="min-w-0">
      <h1 id="kanban-title" className="mb-5 text-2xl font-semibold sm:text-3xl">Kanban de tarefas</h1>
      {(error || moveError) && (
        <p role="alert" className="mb-4 text-sm text-danger">
          {error ?? 'Não foi possível atualizar a tarefa.'}
        </p>
      )}
      <TaskBoard
        tasks={items.filter((item) => item.kind === 'task')}
        onOpen={setEditor}
        onAdd={(status) => setEditor({ id: '', kind: 'task', title: '', date: '', status })}
        onDelete={(item) => {
          if (!update(item, true)) throw new Error('Não foi possível excluir a tarefa.');
        }}
        onMove={(task, status) => setMoveError(!update({ ...task, status }))}
      />
      {editor && (
        <AgendaEditor item={editor} onClose={() => setEditor(undefined)} onSave={update} />
      )}
    </section>
  );
}
