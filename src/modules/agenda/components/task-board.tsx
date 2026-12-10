'use client';

import { useState } from 'react';
import { ArrowRight, CalendarDays, ListOrdered, Pencil, CircleCheck, Ellipsis, Plus } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { List } from '@/components/ui/list';
import { Button } from '@/components/ui/button';
import { formatCivilDate } from '@/components/ui/calendar';
import { taskStatuses, type AgendaItem, type TaskStatus } from '../agenda-model';
import { agendaMenuClass, agendaOptionClass } from './agenda-menu';

type Task = Extract<AgendaItem, { kind: 'task' }>;

export function TaskBoard({
  tasks,
  onOpen,
  onAdd,
  onMove,
  onDelete,
}: {
  tasks: Task[];
  onOpen: (task: Task) => void;
  onAdd: (status: TaskStatus) => void;
  onMove: (task: Task, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {taskStatuses.map((status) => (
        <TaskColumn
          key={status}
          status={status}
          tasks={tasks.filter((task) => task.status === status)}
          onOpen={onOpen}
          onAdd={onAdd}
          onMove={onMove}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

function TaskColumn({
  status,
  tasks,
  onOpen,
  onAdd,
  onMove,
  onDelete,
}: {
  status: TaskStatus;
  tasks: Task[];
  onOpen: (task: Task) => void;
  onAdd: (status: TaskStatus) => void;
  onMove: (task: Task, status: TaskStatus) => void;
  onDelete: (task: Task) => void;
}) {
  const [sort, setSort] = useState('date');
  const sorted = [...tasks].sort((a, b) =>
    sort === 'title'
      ? a.title.localeCompare(b.title, 'pt-BR')
      : (a.date || '9999').localeCompare(b.date || '9999'),
  );
  return (
    <section className="min-h-64 rounded-2xl border border-border bg-card p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-semibold">
          {status} <span className="text-sm font-normal text-muted-foreground">{tasks.length}</span>
        </h2>
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <Button variant="ghost" size="icon" aria-label={'Opções de ' + status}>
              <Ellipsis size={18} />
            </Button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="end" className={agendaMenuClass}>
              <DropdownMenu.RadioGroup value={sort} onValueChange={setSort}>
                <DropdownMenu.RadioItem value="date" className={agendaOptionClass}>
                  <DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator> <CalendarDays size={16} aria-hidden="true" /> Ordenar por data
                </DropdownMenu.RadioItem>
                <DropdownMenu.RadioItem value="title" className={agendaOptionClass}>
                  <DropdownMenu.ItemIndicator>✓</DropdownMenu.ItemIndicator> <ListOrdered size={16} aria-hidden="true" /> Ordenar por título
                </DropdownMenu.RadioItem>
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <Button variant="ghost" className="mb-3 text-primary" onClick={() => onAdd(status)}>
        <Plus size={16} /> Adicionar tarefa
      </Button>
      {sorted.length ? (
        <ul className="space-y-2">
          {sorted.map((task) => (
            <li
              key={task.id}
              className="flex items-center gap-1 rounded-xl border border-border bg-surface-subtle p-1"
            >
              <Button
                variant="ghost"
                size="icon"
                aria-label={(status === 'Concluídas' ? 'Reabrir ' : 'Concluir ') + task.title}
                onClick={() => onMove(task, status === 'Concluídas' ? 'Backlog' : 'Concluídas')}
              >
                <CircleCheck
                  size={17}
                  className={status === 'Concluídas' ? 'text-primary' : 'text-muted-foreground'}
                />
              </Button>
              <button
                type="button"
                onClick={() => onOpen(task)}
                className="min-w-0 flex-1 rounded-lg py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span className="block break-words font-medium">{task.title}</span>
                {task.date && (
                  <time className="text-xs text-muted-foreground" dateTime={task.date}>
                    {formatCivilDate(task.date)}
                  </time>
                )}
              </button>
              <List.Actions id={task.id} onDelete={() => onDelete(task)}>
                <List.Action onSelect={() => onOpen(task)}><Pencil aria-hidden="true" /> Editar tarefa</List.Action>
                {taskStatuses.filter((target) => target !== status).map((target) => (
                  <List.Action key={target} onSelect={() => onMove(task, target)}>
                    <ArrowRight aria-hidden="true" /> Mover para {target}
                  </List.Action>
                ))}
              </List.Actions>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid min-h-32 place-content-center justify-items-center gap-2 text-sm text-muted-foreground">
          <CircleCheck size={24} /> Nenhuma tarefa
        </div>
      )}
    </section>
  );
}
