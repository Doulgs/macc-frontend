'use client';
import { MenuContent } from '@/components/ui/dropdown-menu';
import { cn } from '@/utils';
import { Check, ChevronDown, Lock } from 'lucide-react';
import Link from 'next/link';
import { Collapsible, DropdownMenu } from 'radix-ui';
import { useId } from 'react';
import { visibleNavigation } from '../utils/visible-navigation';
import { type NavItem } from '../types/workspace-shell.types';

export function NavigationModule({
  group,
  pathname,
  compact,
  onNavigate,
}: {
  group: ReturnType<typeof visibleNavigation>[number];
  pathname: string;
  compact: boolean;
  onNavigate: () => void;
}) {
  const moduleId = useId();
  const activeLink = group.links.find(
    (link) => {
      const path = link.href.split('?')[0];
      return !link.disabled && (pathname === path || pathname.startsWith(path + '/'));
    },
  );
  const Icon = group.icon;

  function renderLink({ label, href, icon: LinkIcon, disabled }: NavItem) {
    if (disabled) return (
      <div key={href} aria-disabled="true" title={label + ' · indisponível'}
        className="relative flex min-h-11 items-center gap-3 rounded-2xl px-3 text-sm text-sidebar-muted group-[.is-collapsed]/shell:justify-center group-[.is-collapsed]/shell:px-0 group-[.is-collapsed]/shell:[&>span]:hidden">
        <LinkIcon size={21} aria-hidden="true" />
        <span className="flex-1">{label}</span>
        <Lock size={14} aria-hidden="true" className="shrink-0 group-[.is-collapsed]/shell:absolute group-[.is-collapsed]/shell:right-1 group-[.is-collapsed]/shell:bottom-1 group-[.is-collapsed]/shell:size-3" />
      </div>
    );
    const active = activeLink?.href === href;
    return (
      <Link
        className={cn(
          'nav-link relative flex min-h-11 items-center gap-3 rounded-2xl border-0 px-3 py-2.5 text-sm font-medium text-sidebar-foreground/85 transition-colors hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground [&>svg]:shrink-0 group-[.is-collapsed]/shell:justify-center group-[.is-collapsed]/shell:px-0 group-[.is-collapsed]/shell:[&>span]:hidden',
          active &&
            'nav-active bg-sidebar-selected font-semibold text-sidebar-selected-foreground hover:bg-sidebar-selected hover:text-sidebar-selected-foreground',
        )}
        title={label}
        aria-label={label}
        key={href}
        href={href}
        aria-current={active ? 'page' : undefined}
        onClick={onNavigate}
      >
        <LinkIcon size={21} strokeWidth={1.8} aria-hidden="true" />
        <span>{label}</span>
      </Link>
    );
  }

  if (group.standalone) {
    if (compact) {
      return <div className="grid gap-1">{group.links.map(renderLink)}</div>;
    }

    return (
      <section className="nav-module grid min-w-0 gap-2" aria-labelledby={moduleId}>
        <h2
          id={moduleId}
          className="flex min-h-8 items-center gap-3 px-3 text-[11px] leading-5 font-bold tracking-[0.09em] text-sidebar-muted uppercase after:h-px after:min-w-4 after:flex-1 after:bg-sidebar-muted/25"
        >
          {group.label}
        </h2>
        <div className="nav-module-links grid gap-1">{group.links.map(renderLink)}</div>
      </section>
    );
  }

  if (compact)
    return (
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          className={cn(
            'nav-module-trigger nav-module-compact flex min-h-12 w-full items-center justify-center rounded-[14px] px-0 text-sidebar-muted hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground',
            activeLink && 'nav-module-current bg-sidebar-foreground/15 text-sidebar-foreground',
          )}
          aria-label={group.label}
          title={group.label}
        >
          <Icon size={20} aria-hidden="true" />
        </DropdownMenu.Trigger>
        <MenuContent
          title={group.label}
          className="max-h-[min(60vh,360px)] max-w-[min(22rem,90vw)] overflow-y-auto"
          side="right"
          align="start"
          sideOffset={12}
        >
          {group.links.map(({ href, label, icon: ItemIcon, disabled }) => (
            <DropdownMenu.Item
              asChild={!disabled}
              disabled={disabled}
              className="dropdown-item flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:opacity-50"
              key={href}
            >
              {disabled ? (
                <><ItemIcon size={16} aria-hidden="true" /> {label}<Lock size={14} className="ml-auto" aria-hidden="true" /></>
              ) : (
              <Link
                href={href}
                aria-current={activeLink?.href === href ? 'page' : undefined}
                onClick={onNavigate}
              >
                <ItemIcon size={16} aria-hidden="true" />
                {label}
                {activeLink?.href === href && <Check size={14} aria-hidden="true" />}
              </Link>
              )}
            </DropdownMenu.Item>
          ))}
        </MenuContent>
      </DropdownMenu.Root>
    );

  return (
    <Collapsible.Root
      asChild
      defaultOpen
      className="nav-module grid min-w-0 data-[state=open]:gap-2"
    >
      <section aria-labelledby={moduleId}>
        <h2 id={moduleId}>
          <Collapsible.Trigger className="group/module-trigger flex min-h-8 w-full items-center gap-3 rounded-lg px-3 text-left text-[11px] leading-5 font-bold tracking-[0.09em] text-sidebar-muted uppercase hover:bg-sidebar-foreground/10 hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sidebar-ring">
            <span>{group.label}</span>
            <span className="h-px min-w-4 flex-1 bg-sidebar-muted/25" aria-hidden="true" />
            <ChevronDown
              size={15}
              className="shrink-0 -rotate-90 group-data-[state=open]/module-trigger:rotate-0"
              aria-hidden="true"
            />
          </Collapsible.Trigger>
        </h2>
        <Collapsible.Content>
          <div className="nav-module-links grid gap-1">
            {group.links.map((link) => renderLink(link))}
          </div>
        </Collapsible.Content>
      </section>
    </Collapsible.Root>
  );
}
