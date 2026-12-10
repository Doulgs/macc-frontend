'use client';
import { useState } from 'react';
import { Columns3 } from 'lucide-react';
import { Dialog, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { SelectColor } from '@/components/ui/select-color';
import { IconPreview, SelectIcon } from '@/components/ui/select-icon';
import type { FunnelStage } from '../types/funnel.types';
export function FunnelStageEditor({
  stage,
  onSave,
  onClose,
}: {
  stage?: FunnelStage;
  onSave: (stage: Omit<FunnelStage, 'id'>, id?: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(stage?.name || '');
  const [color, setColor] = useState(stage?.color || '#00d6a6');
  const [icon, setIcon] = useState(stage?.icon || 'tag');
  const [error, setError] = useState('');
  return (
    <Dialog
      open
      onOpenChange={onClose}
      title={stage ? 'Editar etapa' : 'Nova etapa'}
      icon={icon ? <IconPreview name={icon} /> : <Columns3 />}
      iconColor={color}
      headerActions={
        <>
          <SelectIcon iconOnly value={icon} onValueChange={setIcon} />
          <SelectColor iconOnly value={color} onValueChange={setColor} />
        </>
      }
      description="Personalize a etapa do seu funil."
      composed
    >
      <form
        className="contents"
        onSubmit={(event) => {
          event.preventDefault();
          if (!name.trim()) {
            setError('Informe o nome da etapa.');
            return;
          }
          onSave({ name: name.trim(), color, icon }, stage?.id);
          onClose();
        }}
      >
        <DialogBody className="grid gap-5">
          <Field label="Nome" error={error}>
            {(props) => (
              <Input
                {...props}
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            )}
          </Field>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              Cancelar
            </Button>
          </DialogClose>
          <Button type="submit">Salvar etapa</Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
