'use client';

import { Building2, CircleSlash, FileCode2, Search, UserPlus } from 'lucide-react';
import { Field, Input, inputClassName, RadioCard, RadioCardGroup } from '@/components/ui/fields';
import { ResourceField } from '../../resource-field';
import type { ImportSource, SupplierChoice, SupplierDraft } from '../core/catalog-import.types';

export const emptySupplier: SupplierDraft = {
  name: '', tradeName: '', documentType: '', documentNumber: '', stateRegistration: '', email: '', phone: '',
  zipCode: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: '',
};

const draftFields: { key: keyof SupplierDraft; label: string; wide?: boolean }[] = [
  { key: 'name', label: 'Razão social / Nome', wide: true },
  { key: 'tradeName', label: 'Nome fantasia' },
  { key: 'documentNumber', label: 'CNPJ / CPF' },
  { key: 'stateRegistration', label: 'Inscrição estadual' },
  { key: 'email', label: 'E-mail' },
  { key: 'phone', label: 'Telefone' },
  { key: 'zipCode', label: 'CEP' },
  { key: 'street', label: 'Logradouro', wide: true },
  { key: 'number', label: 'Número' },
  { key: 'neighborhood', label: 'Bairro' },
  { key: 'city', label: 'Cidade' },
  { key: 'state', label: 'UF' },
];

export function supplierError(choice: SupplierChoice) {
  if (choice.mode === 'existing' && !choice.id) return 'Escolha um fornecedor.';
  if (choice.mode === 'new') {
    if (!choice.draft.name.trim()) return 'Informe o nome do fornecedor.';
    const digits = choice.draft.documentNumber.replace(/\D/g, '');
    if (digits && digits.length !== 11 && digits.length !== 14) return 'CNPJ deve ter 14 dígitos e CPF, 11.';
    if (choice.draft.state && !/^[A-Za-z]{2}$/.test(choice.draft.state)) return 'UF deve ter 2 letras.';
  }
  return '';
}

export function SupplierStep({ source, choice, onChange }: {
  source: ImportSource;
  choice: SupplierChoice;
  onChange: (choice: SupplierChoice) => void;
}) {
  const nfe = source.type === 'nfe' ? source : undefined;
  const draft = choice.mode === 'new' ? choice.draft : undefined;
  const fromInvoice = !!nfe && choice.mode === 'new' && choice.draft.documentNumber === nfe.supplier.documentNumber;
  const value = choice.mode === 'new' ? (fromInvoice ? 'invoice' : 'new') : choice.mode;
  const select = (mode: string) => onChange(
    mode === 'invoice' && nfe ? { mode: 'new', draft: nfe.supplier }
      : mode === 'new' ? { mode: 'new', draft: emptySupplier }
        : mode === 'existing' ? { mode: 'existing', id: '' } : { mode: 'none' });

  return (
    <div className="grid gap-5">
      {nfe && (
        <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card p-4">
          <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-accent text-primary"><FileCode2 size={19} /></span>
          <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-4">
            <div><dt className="text-muted-foreground">NF-e</dt><dd className="font-semibold">{nfe.invoice.number || '—'} / série {nfe.invoice.series || '—'}</dd></div>
            <div><dt className="text-muted-foreground">Emissão</dt><dd className="font-semibold">{nfe.invoice.issuedAt ? nfe.invoice.issuedAt.split('-').reverse().join('/') : '—'}</dd></div>
            <div><dt className="text-muted-foreground">Itens</dt><dd className="font-semibold">{nfe.items.length}</dd></div>
            <div><dt className="text-muted-foreground">Valor da nota</dt><dd className="font-semibold">{nfe.invoice.total ? Number(nfe.invoice.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '—'}</dd></div>
          </dl>
        </section>
      )}

      <RadioCardGroup value={value} onValueChange={select} aria-label="Fornecedor dos itens" className="lg:grid-cols-3">
        {nfe && <RadioCard value="invoice" icon={<Building2 />} title="Emitente da nota"
          description={`${nfe.supplier.name}. Se o CNPJ já estiver cadastrado, o fornecedor existente é usado; se não, é cadastrado.`} />}
        <RadioCard value="existing" icon={<Search />} title="Fornecedor cadastrado" description="Vincular os itens a um fornecedor que já existe." />
        {!nfe && <RadioCard value="new" icon={<UserPlus />} title="Cadastrar novo" description="Cadastra o fornecedor junto com a importação." />}
        <RadioCard value="none" icon={<CircleSlash />} title="Sem fornecedor" description="Importa só os itens, sem vínculo de compra." />
      </RadioCardGroup>

      {choice.mode === 'existing' && (
        <div className="max-w-md">
          <ResourceField spec={{ key: 'supplierId', label: 'Fornecedor', type: 'select', resource: '/suppliers', required: true, params: { status: 'ACTIVE' } }}
            value={choice.id} onChange={(id) => onChange({ mode: 'existing', id })} />
        </div>
      )}

      {draft && (
        <section aria-label="Dados do fornecedor" className="rounded-2xl border border-border bg-card p-5">
          <h3 className="mb-4 text-sm font-semibold">{fromInvoice ? 'Dados do emitente (revise se quiser)' : 'Dados do novo fornecedor'}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {draftFields.map(({ key, label, wide }) => (
              <Field key={key} label={label + (key === 'name' ? '' : ' (opcional)')} className={wide ? 'lg:col-span-2' : undefined}>
                {(props) => (
                  <Input {...props} className={inputClassName} value={draft[key]}
                    maxLength={key === 'state' ? 2 : 160}
                    onChange={(event) => onChange({ mode: 'new', draft: { ...draft, [key]: event.target.value } })} />
                )}
              </Field>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
