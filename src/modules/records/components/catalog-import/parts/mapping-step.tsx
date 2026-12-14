'use client';

import { ArrowRight, Check } from 'lucide-react';
import { RadioCard, RadioCardGroup } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { cn } from '@/utils';
import { mappedFields, type ColumnMap } from '../core/column-mapping';
import type { CatalogKind, SheetSource } from '../core/catalog-import.types';

export function MappingStep({ source, map, onMapChange, defaultKind, onDefaultKindChange }: {
  source: SheetSource;
  map: ColumnMap;
  onMapChange: (map: ColumnMap) => void;
  defaultKind: CatalogKind;
  onDefaultKindChange: (kind: CatalogKind) => void;
}) {
  const mapped = Object.keys(map).length;
  return (
    <div className="grid gap-5">
      <p className="text-sm text-muted-foreground">
        Encontramos <strong className="text-foreground">{source.rows.length}</strong> linhas e
        reconhecemos <strong className="text-foreground">{mapped}</strong> de {source.headers.length} colunas.
        Ajuste o que estiver diferente.
      </p>

      {map.kind === undefined && (
        <section className="grid gap-2">
          <h3 className="text-sm font-semibold">Tipo dos itens</h3>
          <RadioCardGroup value={defaultKind} onValueChange={(value) => onDefaultKindChange(value as CatalogKind)} className="sm:grid-cols-2">
            <RadioCard value="PRODUCT" title="Produtos" description="Sem coluna Tipo, todas as linhas entram como produto." />
            <RadioCard value="SERVICE" title="Serviços" description="Sem coluna Tipo, todas as linhas entram como serviço." />
          </RadioCardGroup>
        </section>
      )}

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-surface-subtle text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Campo do cadastro</th>
              <th aria-hidden="true" className="w-8" />
              <th className="px-4 py-2.5 font-medium">Coluna do arquivo</th>
              <th className="hidden px-4 py-2.5 font-medium md:table-cell">Exemplo (1ª linha)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {mappedFields.map(({ field, label, required }) => {
              const column = map[field];
              const sample = column === undefined ? '' : source.rows[0]?.[column] ?? '';
              return (
                <tr key={field}>
                  <td className="px-4 py-2">
                    <span className="flex items-center gap-2">
                      <span className={cn('grid size-5 place-items-center rounded-full',
                        column !== undefined ? 'bg-success-surface text-success' : 'bg-surface-subtle text-muted-foreground')}>
                        {column !== undefined && <Check size={12} aria-hidden="true" />}
                      </span>
                      <span className="font-medium">{label}</span>
                      {required && <span className="text-xs text-danger">obrigatório</span>}
                    </span>
                  </td>
                  <td aria-hidden="true" className="text-muted-foreground"><ArrowRight size={14} /></td>
                  <td className="px-4 py-2">
                    <Select aria-label={'Coluna para ' + label} value={column === undefined ? '' : String(column)}
                      onValueChange={(value) => {
                        const next = { ...map };
                        if (value === '') delete next[field];
                        else next[field] = Number(value);
                        onMapChange(next);
                      }}>
                      <option value="">Não importar</option>
                      {source.headers.map((header, index) => (
                        <option key={index} value={String(index)}>{header || `Coluna ${index + 1}`}</option>
                      ))}
                    </Select>
                  </td>
                  <td className="hidden max-w-56 truncate px-4 py-2 text-xs text-muted-foreground md:table-cell" title={sample}>{sample || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
