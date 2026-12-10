'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { IconPreview } from '@/components/ui/select-icon';
import { Pencil, GripVertical, MoreHorizontal, Plus } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { useState } from 'react';
import type { FunnelOpportunity, FunnelStage } from '../types/funnel.types';
export function FunnelColumn({
  stage,
  stages,
  items,
  onEdit,
  onAdd,
  onMove,
  editable,
}: {
  stage: FunnelStage;
  stages: FunnelStage[];
  items: FunnelOpportunity[];
  onEdit: () => void;
  onAdd: (title: string) => void;
  onMove: (id: string, stageId: string) => void;
  editable: boolean;
}) {
  const [title, setTitle] = useState('');
  const [adding, setAdding] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  return (
    <section
      aria-label={stage.name}
      className="flex min-h-96 min-w-0 flex-col rounded-2xl bg-card p-4 outline-offset-2 data-[drag-over=true]:outline-2 data-[drag-over=true]:outline-ring"
      data-drag-over={dragOver}
      onDragOver={(event) => {
        if (editable) {
          event.preventDefault();
          setDragOver(true);
        }
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragOver(false);
        const id = event.dataTransfer.getData('application/x-hourtech-funnel-opportunity');
        if (editable && id) onMove(id, stage.id);
      }}
    >
      <header className="mb-5 flex items-center gap-2">
        <span
          className="grid size-8 shrink-0 place-items-center rounded-xl bg-surface-subtle text-[var(--stage-color)]"
          style={{ '--stage-color': stage.color } as React.CSSProperties}
        >
          <IconPreview name={stage.icon} size={17} />
        </span>
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">{stage.name}</h2>
        <span className="text-xs text-muted-foreground">{items.length}</span>
        {editable && (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={'Ações da etapa ' + stage.name}
              >
                <MoreHorizontal size={17} />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                className="z-[70] min-w-44 rounded-2xl bg-popover p-2 text-sm text-popover-foreground shadow-popover"
              >
                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-3 outline-none data-[highlighted]:bg-accent"
                  onSelect={onEdit}
                >
                  <Pencil size={16} aria-hidden="true" /> Editar etapa
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </header>
      <div className="grid content-start gap-3">
        {items.map((item) => (
          <article
            key={item.id}
            draggable={editable}
            onDragStart={(event) =>
              event.dataTransfer.setData('application/x-hourtech-funnel-opportunity', item.id)
            }
            className="rounded-xl bg-surface-subtle p-3"
          >
            <div className="mb-3 flex items-start gap-2">
              <GripVertical
                size={15}
                aria-hidden
                className="mt-0.5 shrink-0 text-muted-foreground"
              />
              <h3 className="min-w-0 break-words text-sm font-medium">{item.title}</h3>
            </div>
            {editable && (
              <Select
                aria-label={'Mover ' + item.title}
                value={stage.id}
                onValueChange={(stageId) => onMove(item.id, stageId)}
              >
                {stages.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </Select>
            )}
          </article>
        ))}
      </div>
      {!items.length && (
        <p className="flex-1 py-10 text-center text-xs text-muted-foreground">
          Nenhuma oportunidade nesta etapa.
        </p>
      )}
      {editable &&
        (adding ? (
          <form
            className="mt-4 grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              if (title.trim()) {
                onAdd(title.trim());
                setTitle('');
                setAdding(false);
              }
            }}
          >
            <Input
              aria-label={'Título da oportunidade em ' + stage.name}
              placeholder="Título da oportunidade"
              value={title}
              maxLength={160}
              required
              onChange={(event) => setTitle(event.target.value)}
            />
            <div className="flex gap-2">
              <Button type="submit" size="small">
                Adicionar
              </Button>
              <Button type="button" variant="ghost" size="small" onClick={() => setAdding(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        ) : (
          <Button
            type="button"
            className="mt-4 w-full"
            variant="ghost"
            onClick={() => setAdding(true)}
          >
            <Plus size={16} />
            Adicionar oportunidade
          </Button>
        ))}
    </section>
  );
}
