'use client';
import { updateWorkspace, createWorkspace } from '../services/workspaces.service';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { workspaceHeaders, errorFields, errorMessage, type Workspace } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { documentTypes, workspaceSchema, type WorkspaceForm } from '../schemas/workspace-schema.schema';

export function WorkspaceEditor({
  workspace,
  onClose,
  onSave,
}: {
  workspace?: Workspace;
  onClose: () => void;
  onSave: (id: string) => Promise<void>;
}) {
  const { workspace: active, session: { user } } = useWorkspace();
  const [error, setError] = useState('');
  const form = useForm<WorkspaceForm>({
    resolver: zodResolver(workspaceSchema),
    defaultValues: {
      legalName: workspace?.legalName ?? '',
      tradeName: workspace?.tradeName ?? '',
      documentType: workspace?.documentType ?? '',
      documentNumber: workspace?.documentNumber ?? '',
      currency: 'BRL' as const,
      timezone: workspace?.timezone ?? 'America/Sao_Paulo',
    },
  });
  const submit = form.handleSubmit(async (values) => {
    setError('');
    try {
      const headers = workspaceHeaders(active.id);
      const payload = {
        ...values,
        tradeName: values.tradeName || null,
        documentType: values.documentType || null,
        documentNumber: values.documentNumber || null,
      };
      const response = workspace
        ? await updateWorkspace<Workspace>(workspace.id, payload, {
            headers,
          })
        : await createWorkspace<Workspace>(payload, { headers });
      toast.success(workspace ? 'Workspace atualizado.' : 'Workspace criado.');
      await onSave(response.data.id);
    } catch (failure) {
      for (const [field, messages] of Object.entries(errorFields(failure))) {
        if (Object.hasOwn(workspaceSchema.shape, field) && messages[0])
          form.setError(field as keyof typeof workspaceSchema.shape, {
            message: messages[0],
          });
      }
      setError(errorMessage(failure));
    }
  });
  const fields = {
    legalName: 'Razão social',
    tradeName: 'Nome fantasia (opcional)',
    documentType: 'Tipo de documento',
    documentNumber: 'Documento',
    currency: 'Moeda',
    timezone: 'Fuso horário',
  } as const;
  return (
    <Dialog
      open
      onOpenChange={onClose}
      busy={form.formState.isSubmitting}
      title={workspace ? 'Editar workspace' : 'Novo workspace'}
      description={
        workspace
          ? 'Atualize os dados do workspace selecionado.'
          : 'Crie um workspace com equipe e dados próprios.'
      }
      composed
    >
      <form className="contents" onSubmit={submit} noValidate>
        <DialogBody className="grid gap-5">
          {(Object.keys(fields) as (keyof typeof fields)[]).map((name) => (
            <Field
              key={name}
              label={fields[name]}
              error={form.formState.errors[name]?.message}
              hint={name === 'timezone' ? 'Ex.: America/Sao_Paulo' : undefined}
            >
              {(props) =>
                name === 'currency' ? (
                  <Select {...props} value="BRL">
                    <option value="BRL">Real brasileiro (BRL)</option>
                  </Select>
                ) : name === 'documentType' ? (
                  <Select {...props} {...form.register(name)}>
                    <option value="">Selecione (opcional)</option>
                    {documentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
                  </Select>
                ) : (
                  <Input
                    {...props}

                    maxLength={name === 'timezone' ? 64 : name === 'documentNumber' ? 32 : 160}
                    {...form.register(name)}
                  />
                )
              }
            </Field>
          ))}
          {error && (
            <p
              role="alert"
              className="inline-error rounded-lg border border-danger/30 bg-danger-surface px-3 py-2 text-sm text-danger"
            >
              {error}
            </p>
          )}
        </DialogBody>
        <DialogFooter>
          {!workspace && (
            <Button type="button" variant="outline" className="mr-auto" disabled={form.formState.isSubmitting} onClick={() => {
              form.setValue('legalName', user.legalName || user.fullName);
              if (user.tradeName) form.setValue('tradeName', user.tradeName);
              if (user.documentType && user.document && user.document.length <= 32) {
                form.setValue('documentType', user.documentType);
                form.setValue('documentNumber', user.document);
              }
            }}>
              Usar meus dados cadastrais
            </Button>
          )}
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"

              disabled={form.formState.isSubmitting}
            >
              Cancelar
            </Button>
          </DialogClose>
          <Button disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Salvando…' : 'Salvar workspace'}
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
