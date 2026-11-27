'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import { cn } from '@/utils';
import { iconOptions } from '../core/icon-options';
import type { SelectIconProps } from '../core/icon-types';
export function IconContent({
  value,
  onValueChange,
  onClose,
  allowClear,
}: SelectIconProps & { onClose: () => void }) {
  const [draft, setDraft] = useState(value);
  const [search, setSearch] = useState('');
  const visible = iconOptions.filter((option) =>
    (option.label + ' ' + option.value)
      .toLocaleLowerCase('pt-BR')
      .includes(search.toLocaleLowerCase('pt-BR')),
  );
  return (
    <div className="w-[min(380px,calc(100vw-24px))]">
      <header className="border-b border-border/50 px-4 py-3">
        <h3 className="text-sm font-semibold">Seletor de ícones</h3>
      </header>
      <div className="space-y-4 bg-modal-body p-4">
        <SearchInput
          aria-label="Buscar ícone"
          placeholder="Buscar ícone…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div
          className="grid max-h-64 grid-cols-5 gap-2 overflow-auto sm:grid-cols-7"
          role="group"
          aria-label="Ícones disponíveis"
        >
          {visible.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              aria-label={label}
              aria-pressed={draft === value}
              title={label}
              onClick={() => setDraft(value)}
              className={cn(
                'grid size-10 place-items-center rounded-xl bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                draft === value && 'bg-primary text-primary-foreground',
              )}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
        {!visible.length && (
          <p className="py-6 text-center text-sm text-muted-foreground">Nenhum ícone encontrado.</p>
        )}
      </div>
      <footer className="flex items-center justify-end gap-2 border-t border-border/50 p-4">
        {allowClear && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onValueChange('');
              onClose();
            }}
          >
            Limpar
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          type="button"
          disabled={!draft}
          onClick={() => {
            onValueChange(draft);
            onClose();
          }}
        >
          Confirmar
        </Button>
      </footer>
    </div>
  );
}
