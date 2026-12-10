'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { api, errorFields, errorMessage, type Session } from '@/api';
import { PageHeading } from '@/components/layout/page-heading';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/fields';
import { useRefreshWorkspace, useWorkspace } from '@/contexts/workspace';
import type { components } from '@/types/api-contract';
import { documentTypes } from '../schemas/workspace-schema.schema';

type Profile = components['schemas']['ProfilePatch'];
type ProfileInput = Partial<Record<keyof Profile, string>>;
type ProfileField = {
  key: keyof Profile;
  label: string;
  max?: number;
  type?: string;
  options?: readonly { value: string; label: string }[];
};

const sections: { title: string; fields: ProfileField[] }[] = [
  {
    title: 'Dados pessoais',
    fields: [
      { key: 'displayName', label: 'Nome de exibição', max: 160 },
      { key: 'legalName', label: 'Nome legal', max: 160 },
      { key: 'tradeName', label: 'Nome fantasia', max: 160 },
      { key: 'birthDate', label: 'Data de nascimento', type: 'date' },
      { key: 'phoneCountryCode', label: 'Código do país do telefone', max: 6 },
      { key: 'phoneNumber', label: 'Telefone', type: 'tel', max: 32 },
      { key: 'personType', label: 'Tipo de pessoa', options: [
        { value: 'INDIVIDUAL', label: 'Pessoa física' },
        { value: 'LEGAL_ENTITY', label: 'Pessoa jurídica' },
      ] },
      { key: 'documentType', label: 'Tipo de documento', options: documentTypes.map((type) => ({ value: type, label: type })) },
      { key: 'document', label: 'Documento', max: 50 },
      { key: 'documentCountry', label: 'País emissor (sigla)', max: 2 },
    ],
  },
  {
    title: 'Endereço',
    fields: [
      { key: 'country', label: 'País (sigla)', max: 2 },
      { key: 'postalCode', label: 'CEP ou código postal', max: 24 },
      { key: 'state', label: 'Estado', max: 100 },
      { key: 'city', label: 'Cidade', max: 120 },
      { key: 'neighborhood', label: 'Bairro', max: 120 },
      { key: 'street', label: 'Logradouro', max: 160 },
      { key: 'streetNumber', label: 'Número', max: 24 },
      { key: 'addressComplement', label: 'Complemento', max: 160 },
    ],
  },
];

function profileValues(user: Session['user']): ProfileInput {
  return Object.fromEntries(sections.flatMap(({ fields }) =>
    fields.map(({ key }) => [key, user[key] ?? '']),
  ));
}

export function AccountScreen() {
  const { session } = useWorkspace();
  return <ProfileForm key={session.user.id} user={session.user} />;
}

function ProfileForm({ user }: { user: Session['user'] }) {
  const refresh = useRefreshWorkspace();
  const form = useForm<ProfileInput>({ defaultValues: profileValues(user) });
  const [profileError, setProfileError] = useState('');
  const [sendingReset, setSendingReset] = useState(false);

  const submit = form.handleSubmit(async (values) => {
    setProfileError('');
    form.clearErrors();
    const normalized = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, (value ?? '').trim()]),
    ) as ProfileInput;
    if (Boolean(normalized.document) !== Boolean(normalized.documentType)) {
      form.setError('document', { message: 'Informe o tipo e o número do documento.' }, { shouldFocus: true });
      return;
    }
    if (!normalized.document && (user.document || normalized.documentCountry)) {
      form.setError('document', { message: 'Informe o documento para atualizar estes dados.' }, { shouldFocus: true });
      return;
    }
    try {
      const { data } = await api.patch<Session['user']>('/auth/profile', {
        ...normalized,
        birthDate: normalized.birthDate || undefined,
        personType: normalized.personType || undefined,
        document: normalized.document || undefined,
        documentType: normalized.documentType || undefined,
        documentCountry: normalized.documentCountry || undefined,
        country: normalized.country || undefined,
      });
      form.reset(profileValues(data));
      await refresh();
      toast.success('Dados da conta atualizados.');
    } catch (failure) {
      for (const [key, messages] of Object.entries(errorFields(failure))) {
        if (Object.hasOwn(normalized, key) && messages[0]) {
          form.setError(key as keyof Profile, { message: messages[0] });
        }
      }
      setProfileError(errorMessage(failure));
    }
  });

  async function sendPasswordReset() {
    setSendingReset(true);
    try {
      await api.post('/auth/forgot-password', { email: user.email });
      toast.success('Se o e-mail estiver apto a receber mensagens, você receberá um link de redefinição.');
    } catch (failure) {
      toast.error(errorMessage(failure));
    } finally {
      setSendingReset(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-5xl">
      <PageHeading eyebrow="Configurações" title="Conta" />
      <div className="grid gap-5">
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-card p-5">
          <div>
            <h2 className="font-semibold">Acesso</h2>
            <p className="mt-1 break-all text-sm text-muted-foreground">{user.email}</p>
          </div>
          <Button type="button" variant="outline" loading={sendingReset} onClick={() => void sendPasswordReset()}>
            <Mail size={16} aria-hidden="true" /> Redefinir senha
          </Button>
        </section>
        <form className="grid gap-5" onSubmit={submit}>
          {sections.map(({ title, fields }) => (
            <section key={title} className="grid gap-4 rounded-2xl bg-card p-5">
              <h2 className="font-semibold">{title}</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {fields.map(({ key, label, options, max, type }) => (
                  <Field key={key} label={label} error={form.formState.errors[key]?.message}>
                    {(props) => options ? (
                      <select {...props} {...form.register(key)}
                        className="min-h-11 w-full rounded-xl border border-input bg-card px-3 text-sm">
                        <option value="">Selecione</option>
                        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                      </select>
                    ) : <Input {...props} {...form.register(key)} maxLength={max} type={type} />}
                  </Field>
                ))}
              </div>
            </section>
          ))}
          {profileError && <p role="alert" className="text-sm text-danger">{profileError}</p>}
          <div className="flex justify-end">
            <Button type="submit" loading={form.formState.isSubmitting} disabled={!form.formState.isDirty}>
              Salvar dados
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
