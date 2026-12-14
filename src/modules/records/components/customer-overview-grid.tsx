'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { GridStack, type GridStackWidget } from 'gridstack';
import { Dialog as Drawer } from 'radix-ui';
import { GripVertical, LayoutGrid, Plus, X } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '@/components/ui/button';
import { ChartCard, MetricCard } from '@/components/ui/layered-card';
import type { DashboardLayout, DashboardWidgetPosition } from '../types/dashboard-layout.types';
import styles from './customer-overview-grid.module.css';

export type CustomerOverviewCard = {
  id: string;
  title: ReactNode;
  /** Plain-text name used where the title cannot be rendered, such as the card drawer. */
  label?: string;
  /** Starts in the personalization drawer until the user adds it. */
  defaultHidden?: boolean;
  /** Initial size in grid units (24 columns, 32 px rows) when the card has no saved position. */
  defaultSize?: { w: number; h: number };
  content: ReactNode;
  actions?: ReactNode;
  variant: 'metric' | 'chart';
};

const legacyRowsOffset = 17;
const columns = 24;
const cellHeight = 32;
const minimumWidth = 3;
const minimumHeight = 3;

const defaultLayout: GridStackWidget[] = [
  { id: 'mrr', x: 0, y: 0, w: 7, h: 7 },
  { id: 'health', x: 7, y: 0, w: 5, h: 7 },
  { id: 'milestones', x: 7, y: 7, w: 5, h: 4 },
].map(({ id, x, y, w, h }) => ({ id, x: x * 2, y: y * 2, w: w * 2, h: h * 2 }));

// Cards without a default position (one per objective, for instance) start below the others;
// GridStack compacts them upwards into the first free row.
function layoutFor(cards: Pick<CustomerOverviewCard, 'id' | 'defaultSize'>[]): GridStackWidget[] {
  return cards.map(({ id, defaultSize }, index) => defaultLayout.find((item) => item.id === id)
    ?? { id, x: 0, y: 1_000 + index, w: defaultSize?.w ?? columns, h: defaultSize?.h ?? 8 });
}

// Encodes id and size so the grid re-initialises when either changes.
function layoutKey(cards: Pick<CustomerOverviewCard, 'id' | 'defaultSize'>[]) {
  return cards.map(({ id, defaultSize }) => [id, defaultSize?.w ?? '', defaultSize?.h ?? ''].join('~')).join('|');
}

function parseLayoutKey(key: string) {
  return key ? key.split('|').map((part) => {
    const [id, w, h] = part.split('~');
    return { id, defaultSize: w && h ? { w: Number(w), h: Number(h) } : undefined };
  }) : [];
}

type Visibility = { hidden: string[]; shown: string[] };

const isPosition = (item: unknown): item is DashboardWidgetPosition => !!item && typeof item === 'object'
  && typeof (item as DashboardWidgetPosition).id === 'string'
  && (['x', 'y', 'w', 'h'] as const).every((key) => Number.isInteger((item as DashboardWidgetPosition)[key]));

// Before the API stored layouts, each browser kept them in localStorage, per customer.
// They are read only while the user has no saved layout, and become the saved one on the next change.
function legacyLayout(storageKey: string): Pick<DashboardLayout, 'widgets' | 'hidden' | 'shown'> {
  const ids = (value: unknown) => Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  try {
    const savedVisibility: unknown = JSON.parse(localStorage.getItem(storageKey + ':hidden') ?? 'null');
    const visibility: Visibility = Array.isArray(savedVisibility) ? { hidden: ids(savedVisibility), shown: [] }
      : savedVisibility && typeof savedVisibility === 'object'
        ? { hidden: ids((savedVisibility as Visibility).hidden), shown: ids((savedVisibility as Visibility).shown) }
        : { hidden: [], shown: [] };
    const fineLayout = localStorage.getItem(storageKey + ':24x32');
    const saved: unknown = JSON.parse(fineLayout ?? localStorage.getItem(storageKey) ?? 'null');
    const scale = fineLayout === null ? 2 : 1;
    const items = Array.isArray(saved) ? saved.filter(isPosition) : [];
    // The oldest layout had no MRR card and started 17 rows lower.
    const offset = scale === 2 && !items.some(({ id }) => id === 'mrr') ? legacyRowsOffset : 0;
    return {
      ...visibility,
      widgets: items.map(({ id, x, y, w, h }) => ({ id, x: x * scale, y: (y + offset) * scale, w: w * scale, h: h * scale })),
    };
  } catch {
    return { widgets: [], hidden: [], shown: [] };
  }
}

const fits = ({ x, y, w, h }: DashboardWidgetPosition) =>
  x >= 0 && y >= 0 && w >= minimumWidth && x + w <= columns && h >= minimumHeight;

function cardLabel(card: CustomerOverviewCard) {
  return card.label ?? (typeof card.title === 'string' ? card.title : card.id);
}

export function CustomerOverviewGrid({
  cards,
  savedLayout,
  legacyStorageKey,
  onLayoutChange,
  personalizing,
  onPersonalizingEnd,
  panelContainer,
}: {
  cards: CustomerOverviewCard[];
  /** Layout saved by the user, or null to use the default one. Read once, when the grid mounts. */
  savedLayout: DashboardLayout | null;
  /** localStorage key of the layout kept by older versions, used while there is no saved layout. */
  legacyStorageKey?: string;
  onLayoutChange: (layout: DashboardLayout) => void;
  personalizing: boolean;
  onPersonalizingEnd: () => void;
  /** Element beside the profile where the personalization drawer is rendered. */
  panelContainer: HTMLElement | null;
}) {
  const container = useRef<HTMLDivElement>(null);
  const gridInstance = useRef<GridStack | null>(null);
  const personalizingRef = useRef(personalizing);
  const [initial] = useState(() => savedLayout ?? (legacyStorageKey
    ? legacyLayout(legacyStorageKey) : { widgets: [], hidden: [], shown: [] }));
  const [visibility, setVisibility] = useState<Visibility>({ hidden: initial.hidden, shown: initial.shown });
  // Last known position of every card, including removed ones, so a card comes back where it was.
  const positions = useRef(new Map(initial.widgets.filter(fits).map((item) => [item.id, item])));
  const onLayoutChangeRef = useRef(onLayoutChange);
  useEffect(() => {
    onLayoutChangeRef.current = onLayoutChange;
  }, [onLayoutChange]);

  const isVisible = (card: CustomerOverviewCard) => !visibility.hidden.includes(card.id)
    && (!card.defaultHidden || visibility.shown.includes(card.id));
  const visibleCards = cards.filter(isVisible);
  const hiddenCards = cards.filter((card) => !isVisible(card));
  const visibleKey = layoutKey(visibleCards);
  const layout = layoutFor(visibleCards);

  // Cards that no longer exist (such as the former per-objective cards) are dropped from the saved layout.
  const knownIds = useRef(new Set<string>());
  useEffect(() => {
    knownIds.current = new Set(cards.map(({ id }) => id));
  }, [cards]);

  function emit(ids: Visibility) {
    const known = (id: string) => knownIds.current.has(id);
    onLayoutChangeRef.current({
      columns,
      widgets: [...positions.current.values()].filter(({ id }) => known(id)),
      hidden: ids.hidden.filter(known),
      shown: ids.shown.filter(known),
    });
  }

  function changeVisibility(id: string, visible: boolean) {
    const ids: Visibility = {
      hidden: visibility.hidden.filter((item) => item !== id).concat(visible ? [] : [id]),
      shown: visibility.shown.filter((item) => item !== id).concat(visible ? [id] : []),
    };
    setVisibility(ids);
    emit(ids);
  }
  const visibilityRef = useRef(visibility);
  useEffect(() => {
    visibilityRef.current = visibility;
  }, [visibility]);

  useEffect(() => {
    if (!container.current) return;
    const grid = GridStack.init({
      column: columns,
      cellHeight,
      margin: 8,
      handle: '.layered-title',
      staticGrid: true,
      alwaysShowResizeHandle: true,
      columnOpts: { columnMax: columns, breakpoints: [{ w: 680, c: 1 }], layout: 'list' },
    }, container.current);
    if (!grid) return;
    gridInstance.current = grid;

    const restored = layoutFor(parseLayoutKey(visibleKey)).map((fallback) => {
      const item = positions.current.get(String(fallback.id));
      return item ? { ...item } : fallback;
    });
    if (positions.current.size) grid.load(restored, false);

    grid.setStatic(!personalizingRef.current);
    grid.on('dragstop resizestop', () => {
      // A narrow screen stacks the cards in one column; that arrangement is not the user's layout.
      if (grid.getColumn() !== columns) return;
      for (const item of grid.save(false) as GridStackWidget[]) {
        if (isPosition(item)) positions.current.set(item.id, { id: item.id, x: item.x, y: item.y, w: item.w, h: item.h });
      }
      emit(visibilityRef.current);
    });

    return () => {
      gridInstance.current = null;
      grid.destroy(false);
    };
  }, [visibleKey]);

  useEffect(() => {
    personalizingRef.current = personalizing;
    gridInstance.current?.setStatic(!personalizing);
  }, [personalizing]);

  return (
    <>
    <div ref={container} className={cn('grid-stack', personalizing && styles.personalizing, personalizing &&
      'rounded-xl bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:var(--gs-column-width)_var(--gs-cell-height)] ring-1 ring-border')}>
      {layout.map((position) => {
        const card = visibleCards.find(({ id }) => id === position.id);
        if (!card) return null;
        const OverviewCard = card.variant === 'metric' ? MetricCard : ChartCard;
        return (
          <div key={card.id} className="grid-stack-item" gs-id={card.id}
            gs-x={position.x} gs-y={position.y} gs-w={position.w} gs-h={position.h}
            gs-min-w={minimumWidth} gs-min-h={minimumHeight}>
            <div className="grid-stack-item-content">
              <OverviewCard
                title={card.title}
                icon={personalizing ? <GripVertical size={16} strokeWidth={3.5} className="text-foreground" /> : undefined}
                actions={personalizing
                  ? <Button variant="ghost" size="icon" aria-label={'Remover card ' + cardLabel(card)}
                      onClick={() => changeVisibility(card.id, false)}><X size={16} aria-hidden="true" /></Button>
                  : card.actions}
                className={cn('h-full [&>.layered-header]:shrink-0 [&>.layered-body]:min-h-0 [&>.layered-body]:overflow-auto',
                  personalizing && 'ring-1 ring-primary/35 rounded-2xl [&_.layered-title]:cursor-grab [&_.layered-title]:active:cursor-grabbing'
                )}
              >
                {card.content}
              </OverviewCard>
            </div>
          </div>
        );
      })}
    </div>
    {panelContainer && <Drawer.Root open={personalizing} modal={false} onOpenChange={(open) => !open && onPersonalizingEnd()}>
      <Drawer.Portal container={panelContainer}>
        <Drawer.Content
          onInteractOutside={(event) => event.preventDefault()}
          aria-describedby={undefined}
          className="flex h-full min-h-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-foreground shadow-card"
        >
          <header className="flex items-start justify-between gap-3">
            <div>
              <Drawer.Title className="text-base font-semibold">Personalizar visão geral</Drawer.Title>
              <p className="mt-1 text-xs text-muted-foreground">Arraste os cards para reorganizar e adicione os que estiverem ocultos.</p>
            </div>
            <Drawer.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Concluir personalização"><X size={16} aria-hidden="true" /></Button>
            </Drawer.Close>
          </header>
          <section className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)] content-start gap-2 overflow-y-auto" aria-label="Cards disponíveis">
            <h3 className="text-xs font-medium text-muted-foreground">Cards disponíveis</h3>
            {hiddenCards.length ? hiddenCards.map((card) => (
              <div key={card.id} className="flex items-center gap-3 rounded-xl border border-border bg-surface-subtle p-3">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><LayoutGrid size={16} /></span>
                <span className="min-w-0 flex-1 truncate text-sm font-medium" title={cardLabel(card)}>{cardLabel(card)}</span>
                <Button variant="outline" size="icon" aria-label={'Adicionar card ' + cardLabel(card)} title="Adicionar"
                  className="size-8 min-h-8 rounded-full" onClick={() => changeVisibility(card.id, true)}>
                  <Plus size={16} aria-hidden="true" />
                </Button>
              </div>
            )) : (
              <p className="rounded-xl border border-dashed border-border px-4 py-5 text-center text-sm text-muted-foreground">
                Todos os cards já estão na visão geral. Use o × de um card para removê-lo.
              </p>
            )}
          </section>
          <Drawer.Close asChild>
            <Button variant="primary">Concluir personalização</Button>
          </Drawer.Close>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>}
    </>
  );
}
