'use client';
import { type Company } from '@/api';
import { useWorkspace } from '@/contexts/workspace';
import { cn } from '@/utils';
import { Building2, Check, ChevronsUpDown, Plus } from 'lucide-react';
import Link from 'next/link';
import { DropdownMenu } from 'radix-ui';

export function CompanySwitcher({ company, compact }: { company: Company; compact: boolean }) {
  const { session, can, selectCompany } = useWorkspace();
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          className={cn(
            'company-trigger flex min-h-12 w-full min-w-0 shrink-0 items-center gap-2 rounded-xl bg-sidebar-accent text-left text-sidebar-foreground transition-colors hover:bg-sidebar-border data-[state=open]:bg-sidebar-border',
            compact ? 'justify-center' : 'px-2.5 py-2',
          )}
          aria-label={'Trocar workspace: ' + (company.tradeName || company.legalName)}
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-border text-sidebar-foreground">
            <Building2 size={18} aria-hidden="true" />
          </span>
          {!compact && (
            <>
              <span className="grid min-w-0 flex-1">
                <span className="text-xs leading-4 text-sidebar-muted">Workspace ativo</span>
                <strong className="truncate text-sm leading-5">
                  {company.tradeName || company.legalName}
                </strong>
              </span>
              <ChevronsUpDown
                size={15}
                className="shrink-0 text-sidebar-muted"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="dropdown-content z-[60] max-h-[min(60vh,360px)] min-w-52 max-w-[min(22rem,90vw)] overflow-y-auto rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-popover"
          align="start"
          sideOffset={8}
        >
          <DropdownMenu.Label className="dropdown-label px-3 py-2 text-xs font-medium text-muted-foreground">
            Workspaces
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup
            value={company.id}
            onValueChange={(id) => void selectCompany(id)}
          >
            {session.companies.map((item) => (
              <DropdownMenu.RadioItem
                className="dropdown-item flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
                value={item.id}
                key={item.id}
              >
                <Building2 size={15} />
                {item.tradeName || item.legalName}
                <DropdownMenu.ItemIndicator className="dropdown-check ml-auto text-primary">
                  <Check size={15} />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
          {can('companies.manage') && (
            <DropdownMenu.Item
              asChild
              className="dropdown-item flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground"
            >
              <Link href="/configuracoes/empresa?novo=1">
                <Plus size={16} /> Novo workspace
              </Link>
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
