'use client';
import { usePreferences } from '@/stores/preferences.store';
import { cn } from '@/utils';
import { useWorkspace } from '@/contexts/workspace';
import {
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  LogOut,
  Monitor,
  Moon,
  Settings2,
  Sun,
} from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';
import { useId, useState } from 'react';

export function AccountMenu({
  initials,
  logout,
}: {
  initials: string;
  logout: () => Promise<void>;
}) {
  const { session, company } = useWorkspace();
  const [themeOpen, setThemeOpen] = useState(false);
  const themeOptionsId = useId();
  const theme = usePreferences((state) => state.theme);
  const setTheme = usePreferences((state) => state.setTheme);
  const themes = [
    { value: 'light', label: 'Claro', Icon: Sun },
    { value: 'dark', label: 'Escuro', Icon: Moon },
    { value: 'system', label: 'Sistema', Icon: Monitor },
  ] as const;
  const itemClass =
    'flex min-h-12 cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm outline-none data-[highlighted]:bg-surface-subtle data-[state=open]:bg-surface-subtle';
  return (
    <DropdownMenu.Root
      onOpenChange={(open) => {
        if (!open) setThemeOpen(false);
      }}
    >
      <DropdownMenu.Trigger
        aria-label="Menu da conta"
        className="header-profile flex min-h-12 shrink-0 items-center gap-3 rounded-2xl bg-sidebar-accent p-1.5 text-sidebar-foreground transition-colors hover:bg-sidebar-border data-[state=open]:bg-sidebar-border sm:px-3"
      >
        <ChevronsUpDown
          size={16}
          className="hidden shrink-0 text-sidebar-muted sm:block"
          aria-hidden="true"
        />
        <span className="hidden min-w-0 text-right sm:grid">
          <span className="max-w-48 truncate text-xs leading-4 text-sidebar-muted">
            {company.tradeName || company.legalName}
          </span>
          <strong className="max-w-48 truncate text-sm leading-5">{session.user.fullName}</strong>
        </span>
        <span className="avatar relative grid size-9 shrink-0 place-items-center rounded-xl bg-sidebar-border text-xs font-semibold text-sidebar-foreground">
          {initials}
          <span
            className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-sidebar-accent bg-emerald-400"
            aria-hidden="true"
          />
        </span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="account-menu z-[60] w-[min(370px,calc(100vw-24px))] rounded-3xl border border-border bg-popover p-3 text-popover-foreground shadow-popover sm:p-4"
          align="end"
          sideOffset={12}
          collisionPadding={12}
        >
          <DropdownMenu.Label className="flex items-center gap-3 px-2 py-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-accent text-base font-semibold text-accent-foreground">
              {initials}
            </span>
            <span className="grid min-w-0 gap-1">
              <strong className="truncate text-sm">{session.user.fullName}</strong>
              <span className="truncate text-xs font-normal text-muted-foreground">
                {session.user.email}
              </span>
              <span className="text-xs font-normal text-success">Sessão ativa</span>
            </span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="my-3 h-px bg-border" />
          <DropdownMenu.Label className="px-3 pb-2 text-xs font-medium text-muted-foreground">
            Preferências
          </DropdownMenu.Label>
          <DropdownMenu.Item
            className={itemClass}
            aria-expanded={themeOpen}
            aria-controls={themeOptionsId}
            onSelect={(event) => {
              event.preventDefault();
              setThemeOpen((open) => !open);
            }}
          >
            <Moon size={18} className="text-muted-foreground" />
            <span>Tema</span>
            <span className="ml-auto text-muted-foreground">
              {themes.find((item) => item.value === theme)?.label}
            </span>
            <ChevronDown
              size={16}
              className={cn(
                'transition-transform motion-reduce:transition-none',
                themeOpen && 'rotate-180',
              )}
            />
          </DropdownMenu.Item>
          {themeOpen && (
            <DropdownMenu.RadioGroup
              id={themeOptionsId}
              aria-label="Escolher tema"
              value={theme}
              onValueChange={(value) => {
                if (value === 'light' || value === 'dark' || value === 'system') setTheme(value);
              }}
              className="mx-2 mb-2 grid grid-cols-3 gap-1 rounded-xl bg-surface-subtle p-1"
            >
              {themes.map(({ value, label, Icon }) => (
                <DropdownMenu.RadioItem
                  key={value}
                  value={value}
                  onSelect={(event) => event.preventDefault()}
                  className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs text-muted-foreground outline-none data-[highlighted]:bg-accent data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-card"
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </DropdownMenu.RadioItem>
              ))}
            </DropdownMenu.RadioGroup>
          )}
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href="/configuracoes/aparencia">
              <Settings2 size={18} className="text-muted-foreground" />
              Aparência
              <ChevronRight size={16} className="ml-auto text-muted-foreground" />
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-3 h-px bg-border" />
          <DropdownMenu.Item className={itemClass} onSelect={() => void logout()}>
            <LogOut size={18} className="text-muted-foreground" />
            Sair
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
