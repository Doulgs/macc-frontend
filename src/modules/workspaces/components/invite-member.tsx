'use client';
import { createInvitation } from '../services/workspaces.service';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, MailPlus, ShieldCheck, Wallet, ShoppingBag, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Field, Input, RadioCard, RadioCardGroup } from '@/components/ui/fields';
import { workspaceHeaders, errorMessage } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { dateLabel } from '@/utils';
import type { components } from '@/types/api-contract';
import { type Invitation } from '../types/workspace-screens.types';
import { invitationSchema } from '../schemas/invitation-schema.schema';
import { roles } from '../constants/workspace-screens.constants';

export function InviteMember({ onClose }: { onClose: () => void }) {
  const { workspace } = useWorkspace();
  const cache = useQueryClient();
  const [result, setResult] = useState<Invitation>();
  const [error, setError] = useState('');
  const form = useForm<z.infer<typeof invitationSchema>>({
    resolver: zodResolver(invitationSchema),
    defaultValues: { email: '', role: 'VIEWER' },
  });
  const invitationRole = useWatch({ control: form.control, name: 'role' });
  const submit = form.handleSubmit(async (values) => {
    setError('');
    try {
      const payload: components['schemas']['Invite'] = {
        ...values,
        workspaceId: workspace.id,
      };
      const response = await createInvitation<Invitation>(payload, {
        headers: workspaceHeaders(workspace.id),
      });
      setResult(response.data);
      toast.success('Convite criado.');
      await cache.invalidateQueries({ queryKey: ['scope'] });
    } catch (failure) {
      setError(errorMessage(failure));
    }
  });
  async function copy() {
    try {
      await navigator.clipboard.writeText(result!.inviteUrl);
      toast.success('Link copiado.');
    } catch {
      toast.error('Selecione e copie o link no campo.');
    }
  }
  return (
    <Dialog
      open
      onOpenChange={onClose}
      busy={form.formState.isSubmitting}
      title="Convidar pessoa"
      icon={<MailPlus />}
      size="xl"
      description={
        'O convite dá acesso ao workspace ' + (workspace.tradeName || workspace.legalName) + '.'
      }
      composed
    >
      {result ? (
        <>
          <DialogBody className="grid gap-5">
            <Field
              label="Link de convite"
              hint={'Válido até ' + dateLabel(result.expiresAt, workspace.timezone)}
            >
              {(props) => (
                <Input
                  {...props}
                  readOnly
                  value={result.inviteUrl}
                  onFocus={(event) => event.target.select()}
                />
              )}
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => void copy()}>
              <Copy size={17} /> Copiar link
            </Button>
          </DialogFooter>
        </>
      ) : (
        <form className="contents" onSubmit={submit} noValidate>
          <DialogBody className="grid gap-5">
            <Field label="Papel no workspace" error={form.formState.errors.role?.message}>
              {(props) => (
                <RadioCardGroup
                  {...props}
                  value={invitationRole}
                  onValueChange={(value) =>
                    form.setValue('role', value as z.infer<typeof invitationSchema>['role'], {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                >
                  {roles.map((role, index) => {
                    const Icon = [ShieldCheck, Wallet, ShoppingBag, Eye][index];
                    return (
                      <RadioCard
                        key={role.value}
                        value={role.value}
                        title={role.label}
                        icon={<Icon />}
                      />
                    );
                  })}
                </RadioCardGroup>
              )}
            </Field>
            <Field label="E-mail" error={form.formState.errors.email?.message}>
              {(props) => <Input {...props} type="email" {...form.register('email')} />}
            </Field>

            {error && (
              <p
                className="inline-error rounded-lg border border-danger/30 bg-danger-surface px-3 py-2 text-sm text-danger"
                role="alert"
              >
                {error}
              </p>
            )}
          </DialogBody>
          <DialogFooter>
            <DialogClose asChild>
              <Button
                variant="outline"
                type="button"

                disabled={form.formState.isSubmitting}
              >
                Cancelar
              </Button>
            </DialogClose>
            <Button disabled={form.formState.isSubmitting}>
              <MailPlus size={17} /> {form.formState.isSubmitting ? 'Criando…' : 'Criar convite'}
            </Button>
          </DialogFooter>
        </form>
      )}
    </Dialog>
  );
}
