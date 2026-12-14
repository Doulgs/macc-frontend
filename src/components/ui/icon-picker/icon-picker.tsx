'use client';

import { useState } from 'react';
import {
  Bell, BookOpen, BriefcaseBusiness, Building2, CalendarDays, Camera, Car, Check,
  CircleDollarSign, ClipboardList, Coffee, CreditCard, Flag, Gift, Globe, Heart,
  Home, Layers, Mail, Package, Search, Settings, Shapes, ShoppingBag, Star, Tag, Truck, Users, Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/fields';
import { Popover } from '@/components/ui/popover';

const icons = {
  tag: [Tag, 'Etiqueta'], wallet: [Wallet, 'Carteira'], bank: [Building2, 'Banco'],
  money: [CircleDollarSign, 'Dinheiro'], card: [CreditCard, 'Cartão'],
  bag: [ShoppingBag, 'Compras'], package: [Package, 'Pacote'], truck: [Truck, 'Entrega'],
  calendar: [CalendarDays, 'Calendário'], briefcase: [BriefcaseBusiness, 'Trabalho'],
  users: [Users, 'Equipe'], globe: [Globe, 'Mundo'], star: [Star, 'Estrela'],
  heart: [Heart, 'Coração'], coffee: [Coffee, 'Café'], home: [Home, 'Casa'],
  car: [Car, 'Carro'], bell: [Bell, 'Notificação'], book: [BookOpen, 'Livro'],
  clipboard: [ClipboardList, 'Lista'], camera: [Camera, 'Câmera'], gift: [Gift, 'Presente'],
  mail: [Mail, 'E-mail'], flag: [Flag, 'Bandeira'], layers: [Layers, 'Camadas'],
  settings: [Settings, 'Configurações'], check: [Check, 'Concluído'],
} as const;

const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

export function PickerIcon({ value, size = 18 }: { value?: string; size?: number }) {
  const Icon = value && Object.hasOwn(icons, value) ? icons[value as keyof typeof icons][0] : Tag;
  return <Icon size={size} aria-hidden="true" />;
}

export function IconPicker({
  value, onValueChange, disabled, iconOnly = false, live = false, label = 'Selecionar ícone', name, id,
}: {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  iconOnly?: boolean;
  live?: boolean;
  label?: string;
  name?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const results = Object.entries(icons).filter(([key, [, title]]) =>
    normalize(key + ' ' + title).includes(normalize(query.trim())),
  );
  function select(next: string) {
    onValueChange(next);
    if (!live) setOpen(false);
  }
  return (
    <>
      <Popover open={open} onOpenChange={(next) => { setOpen(next); if (next) setQuery(''); }}>
        <Popover.Trigger asChild>
          <Button id={id} type="button" variant={iconOnly ? "ghost" : "outline"} size={iconOnly ? "icon" : undefined} aria-label={label} title={iconOnly ? label : undefined} disabled={disabled}>
            {iconOnly ? <Shapes size={18} aria-hidden="true" /> : <PickerIcon value={value} />}
            {!iconOnly && <span>{label}</span>}
          </Button>
        </Popover.Trigger>
        <Popover.Content align="start" className="border border-border">
          <div className="w-[min(370px,calc(100vw-32px))]">
            <header className="flex items-center justify-between border-b border-border px-4 py-3">
              <h3 className="font-semibold">Seletor de ícone</h3>
              {live && (
                <Button type="button" variant="link" onClick={() => select('')}>
                  Redefinir
                </Button>
              )}
            </header>
            <div className="relative px-4 py-3">
              <Search size={16} className="pointer-events-none absolute top-[1.6rem] left-7 text-muted-foreground" />
              <Input className="pl-9" aria-label="Buscar ícone" placeholder="Buscar ícone…" value={query}
                onChange={(event) => setQuery(event.target.value)} />
            </div>
            <div className="grid max-h-56 grid-cols-5 gap-2 overflow-y-auto border-t border-border bg-modal-body p-4 sm:grid-cols-6">
              {results.map(([key, [Icon, title]]) => (
                <button key={key} type="button" title={title} aria-label={title} aria-pressed={value === key}
                  className="grid aspect-square place-items-center rounded-xl border border-border bg-card hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:text-primary"
                  onClick={() => select(key)}>
                  <Icon size={20} aria-hidden="true" />
                </button>
              ))}
              {!results.length && <p className="col-span-full text-sm text-muted-foreground">Nenhum ícone encontrado.</p>}
            </div>
            {!live && value && <div className="border-t border-border p-2"><Button type="button" variant="ghost" onClick={() => select('')}>Remover ícone</Button></div>}
          </div>
        </Popover.Content>
      </Popover>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
    </>
  );
}
