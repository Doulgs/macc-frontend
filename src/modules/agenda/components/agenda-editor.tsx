'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input, RequiredMark, inputClassName } from '@/components/ui/fields';
import { agendaItemSchema, eventStatuses, taskStatuses, type AgendaItem } from '../agenda-model';

export function AgendaEditor({
  item,
  onClose,
  onSave,
}: {
  item: AgendaItem;
  onClose: () => void;
  onSave: (item: AgendaItem, remove?: boolean) => boolean;
}) {
  const [allDay, setAllDay] = useState(item.kind === 'event' && item.allDay);
  const [error, setError] = useState('');
  const [confirmRemoval, setConfirmRemoval] = useState(false);
  const event = item.kind === 'event' ? item : undefined;

  function submit(formEvent: FormEvent<HTMLFormElement>) {
    formEvent.preventDefault();
    const fields = new FormData(formEvent.currentTarget);
    const start = String(fields.get('start') ?? event?.start ?? '09:00');
    const end = String(fields.get('end') ?? event?.end ?? '10:00');
    const result = agendaItemSchema.safeParse({
      ...item,
      id: item.id || crypto.randomUUID(),
      title: fields.get('title'),
      date: fields.get('date'),
      status: fields.get('status'),
      location: fields.get('location'),
      allDay,
      start,
      end,
    });
    if (!result.success) {
      setError('Confira o título, a data e os demais campos.');
      return;
    }
    if (event && !allDay && end <= start) {
      setError('O horário de término deve ser posterior ao início.');
      return;
    }
    if (onSave(result.data)) onClose();
    else setError('Não foi possível salvar a agenda neste navegador.');
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={
        event
          ? item.id
            ? 'Editar evento'
            : 'Novo evento'
          : item.id
            ? 'Editar tarefa'
            : 'Nova tarefa'
      }
      description={
        event ? 'Defina a data e a disponibilidade.' : 'Organize a tarefa no seu quadro.'
      }
    >
      <form className="grid gap-4" onSubmit={submit}>
        <label className="grid gap-1 text-sm font-medium">
          <span>Título<RequiredMark /></span>
          <Input autoFocus name="title" required maxLength={160} defaultValue={item.title} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            <span>Data{event && <RequiredMark />}</span>
            <Input name="date" type="date" required={Boolean(event)} defaultValue={item.date} />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Status
            <select name="status" className={inputClassName} defaultValue={item.status}>
              {(event ? eventStatuses : taskStatuses).map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
          </label>
        </div>
        {event && (
          <>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={allDay}
                onChange={(change) => setAllDay(change.target.checked)}
              />
              Dia inteiro
            </label>
            <div hidden={allDay} className={allDay ? undefined : 'grid grid-cols-2 gap-3'}>
              <label className="grid gap-1 text-sm font-medium">
                <span>Início<RequiredMark /></span>
                <Input
                  name="start"
                  type="time"
                  required={!allDay}
                  disabled={allDay}
                  defaultValue={event.start}
                />
              </label>
              <label className="grid gap-1 text-sm font-medium">
                <span>Término<RequiredMark /></span>
                <Input
                  name="end"
                  type="time"
                  required={!allDay}
                  disabled={allDay}
                  defaultValue={event.end}
                />
              </label>
            </div>
            <label className="grid gap-1 text-sm font-medium">
              Local
              <Input name="location" maxLength={200} defaultValue={event.location} />
            </label>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
        {confirmRemoval && (
          <p role="status" className="text-sm">
            Confirma a exclusão de “{item.title}”?
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          {item.id && (
            <Button
              type="button"
              variant="ghost"
              className="mr-auto text-danger"
              onClick={() => {
                if (!confirmRemoval) setConfirmRemoval(true);
                else if (onSave(item, true)) onClose();
                else setError('Não foi possível excluir o item.');
              }}
            >
              {confirmRemoval ? 'Confirmar exclusão' : 'Excluir'}
            </Button>
          )}
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit">Salvar</Button>
        </div>
      </form>
    </Dialog>
  );
}
