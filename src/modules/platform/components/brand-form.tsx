'use client';
import { updateBrand, createBrand } from '../services/platform.service';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '@/api';
import { SelectColor } from '@/components/ui/select-color';
import { Input, RequiredMark } from '@/components/ui/fields';
import { Button } from '@/components/ui/button';
import { type Brand } from '../types/platform-screen.types';
import { grantConfig } from '../utils/grant-config';

export function BrandForm({
  brand,
  grant,
  onSaved,
}: {
  brand?: Brand;
  grant: string;
  onSaved: (id: string) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [color, setColor] = useState(brand?.primaryColor ?? '#00E5B0');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      const result = brand
        ? await updateBrand<Brand>(brand.id, data, grantConfig(grant))
        : await createBrand<Brand>(data, grantConfig(grant));
      await onSaved(result.data.id);
      toast.success('Marca salva.');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="grid min-w-0 content-start gap-4 rounded-2xl bg-card p-5 shadow-card [&_h2]:text-base [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-muted-foreground [&_label]:grid [&_label]:gap-1.5 [&_label]:text-sm"
      onSubmit={submit}
    >
      <h2>{brand ? 'Identidade da marca' : 'Nova marca'}</h2>
      <label>
        <span>Nome<RequiredMark /></span>
        <Input name="name" maxLength={160} required defaultValue={brand?.name} />
      </label>
      {!brand && (
        <>
          <label>
            <span>Identificador<RequiredMark /></span>
            <Input
              name="slug"
              maxLength={96}
              required
              pattern={'[a-z][a-z0-9\\-]{1,94}[a-z0-9]'}
              placeholder="minha-marca"
            />
          </label>
          <label>
            Domínio principal
            <Input
              name="domain"
              autoComplete="off"
              maxLength={247}
              required
              placeholder="gestao.exemplo.com.br"
            />
          </label>
        </>
      )}
      <label>
        URL do logo
        <Input
          name="logoUrl"
          maxLength={800}
          defaultValue={brand?.logoUrl}
          placeholder="https://…"
        />
      </label>
      <label>
        Cor principal
        <SelectColor
          label="Cor principal"
          name="primaryColor"
          value={color}
          onValueChange={setColor}
          disabled={busy}
        />
      </label>
      <Button type="submit" disabled={busy}>
        Salvar marca
      </Button>
    </form>
  );
}
