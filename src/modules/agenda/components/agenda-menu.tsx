'use client';

import { Calendar, CalendarDays, CalendarRange, CalendarX, Check, ChevronDown, CircleCheck, Columns3, Grid2X2, List, Sun } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { Button } from '@/components/ui/button';
import { agendaViews, type AgendaView } from '../agenda-model';

export const agendaMenuClass =
  'z-50 min-w-48 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg';
export const agendaOptionClass =
  'flex cursor-default items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground';
export const agendaFilters = [
  ['weekends', 'Mostrar fins de semana'],
  ['declined', 'Mostrar eventos recusados'],
  ['completed', 'Mostrar tarefas concluídas'],
] as const;
export type AgendaFilters = Record<(typeof agendaFilters)[number][0], boolean>;

const viewIcons = {
  day: Calendar, week: CalendarRange, month: CalendarDays,
  year: Grid2X2, schedule: List, fourDays: Columns3,
};
const filterIcons = { weekends: Sun, declined: CalendarX, completed: CircleCheck };

export function AgendaMenu({
  view,
  filters,
  onView,
  onFilter,
}: {
  view: AgendaView;
  filters: AgendaFilters;
  onView: (view: AgendaView) => void;
  onFilter: (key: keyof AgendaFilters, checked: boolean) => void;
}) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button variant="outline" aria-label="Visualização da agenda">
          {agendaViews.find(([value]) => value === view)?.[1]} <ChevronDown size={16} />
        </Button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={6} className={agendaMenuClass}>
          <DropdownMenu.RadioGroup
            value={view}
            onValueChange={(value) => onView(value as AgendaView)}
          >
            {agendaViews.map(([value, label, shortcut]) => {
              const Icon = viewIcons[value];
              return (
                <DropdownMenu.RadioItem
                  key={value}
                  value={value}
                  className={agendaOptionClass}
                  aria-keyshortcuts={shortcut}
                >
                  <span className="w-4">
                    <DropdownMenu.ItemIndicator>
                      <Check size={14} />
                    </DropdownMenu.ItemIndicator>
                  </span>
                  <Icon size={16} aria-hidden="true" />
                  {label}
                  <kbd className="ml-auto pl-5 text-xs text-muted-foreground">{shortcut}</kbd>
                </DropdownMenu.RadioItem>
              );
            })}
          </DropdownMenu.RadioGroup>
          <DropdownMenu.Separator className="my-1 border-t border-border" />
          {agendaFilters.map(([key, label]) => {
            const Icon = filterIcons[key];
            return (
              <DropdownMenu.CheckboxItem
                key={key}
                checked={filters[key]}
                className={agendaOptionClass}
                onSelect={(event) => event.preventDefault()}
                onCheckedChange={(checked) => onFilter(key, checked === true)}
              >
                <span className="w-4">
                  <DropdownMenu.ItemIndicator>
                    <Check size={14} />
                  </DropdownMenu.ItemIndicator>
                </span>
                <Icon size={16} aria-hidden="true" />
                {label}
              </DropdownMenu.CheckboxItem>
            );
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
