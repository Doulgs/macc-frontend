'use client';
import { updateCompany, createCompany } from '../services/workspaces.service';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogBody, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { companyHeaders, errorFields, errorMessage, type Company } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { companySchema } from '../schemas/company-schema.schema';

export function CompanyEditor({
  company,
  onClose,
  onSave,
}: {
  company?: Company;
  onClose: () => void;
  onSave: (id: string) => Promise<void>;
}) {
  const { company: active } = useWorkspace();
  const [error, setError] = useState('');
  const form = useForm({
    resolver: zodResolver(companySchema),
    defaultValues: {
      legalName: company?.legalName ?? '',
      tradeName: company?.tradeName ?? '',
      currency: 'BRL' as const,
      timezone: company?.timezone ?? 'America/Sao_Paulo',
    },
  });
  const submit = form.handleSubmit(async (values) => {
    setError('');
    try {
      const headers = companyHeaders(active.id);
      const payload = { ...values, tradeName: values.tradeName || null };
      const response = company
        ? await updateCompany<Company>(company.id, payload, {
            headers,
          })
        : await createCompany<Company>(payload, { headers });
      toast.success(company ? 'Workspace atualizado.' : 'Workspace criado.');
      await onSave(response.data.id);
    } catch (failure) {
      for (const [field, messages] of Object.entries(errorFields(failure))) {
        if (Object.hasOwn(companySchema.shape, field) && messages[0])
          form.setError(field as keyof typeof companySchema.shape, {
            message: messages[0],
          });
      }
      setError(errorMessage(failure));
    }
  });
  const fields = {
    legalName: 'Razão social',
    tradeName: 'Nome fantasia (opcional)',
    currency: 'Moeda',
    timezone: 'Fuso horário',
  } as const;
  return (
    <Dialog
      open
      onOpenChange={onClose}
      busy={form.formState.isSubmitting}
      title={company ? 'Editar workspace' : 'Novo workspace'}
      description={
        company
          ? 'Atualize os dados da empresa selecionada.'
          : 'Crie uma empresa separada, com equipe e dados próprios.'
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
                ) : (
                  <Input
                    {...props}

                    maxLength={name === 'timezone' ? 64 : 160}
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
