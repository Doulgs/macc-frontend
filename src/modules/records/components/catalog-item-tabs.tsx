'use client';
import { Fragment, type ReactNode } from 'react';
import { Tabs } from 'radix-ui';
import { cn } from '@/utils';
import { normalizePage, type ApiPage, type ApiRow } from '@/api';
import { useScopedQuery } from '@/contexts/workspace';
import { Field, Input, inputClassName } from '@/components/ui/fields';
import {
  catalogItemTabs,
  catalogLayoutKeys,
  type CatalogDerivedField,
  type CatalogFieldSpan,
  type CatalogSection,
} from '../constants/catalog-item-layout.constants';
import { type FieldSpec } from '../types/resource-definitions.types';

const spans: Record<CatalogFieldSpan, string> = {
  2: 'sm:col-span-2',
  3: 'sm:col-span-3',
  4: 'sm:col-span-4',
  5: 'sm:col-span-5',
  6: 'sm:col-span-6',
  9: 'sm:col-span-9',
  10: 'sm:col-span-10',
  12: 'sm:col-span-12',
};

function DerivedField({ field, source }: { field: CatalogDerivedField; source?: string }) {
  // Same params as the select of that resource, so the list comes from its cache.
  const lookup = useScopedQuery<ApiPage<ApiRow> | ApiRow[]>(
    field.resource ?? '/unused',
    { page: 0, size: 50 },
    { enabled: !!field.resource },
  );
  const rows = lookup.data ? normalizePage(lookup.data).items : undefined;
  return (
    <Field label={field.label}>
      {(props) => (
        <Input
          {...props}
          readOnly
          tabIndex={-1}
          value={field.value(source, rows)}
          placeholder="—"
          className={cn(inputClassName, 'truncate cursor-default')}
        />
      )}
    </Field>
  );
}

const gridClassName = 'grid grid-cols-1 gap-x-4 gap-y-4.5 sm:grid-cols-12';

export function CatalogItemTabList() {
  return (
    <Tabs.List
      aria-label="Etapas do cadastro"
      className="grid shrink-0 grid-cols-3 gap-1 bg-layered-shell px-2 pt-2 shadow-[inset_0_-1px_var(--border)] sm:gap-2 sm:px-4"
    >
      {catalogItemTabs.map(({ id, label, description, icon: Icon }) => (
        <Tabs.Trigger
          key={id}
          value={id}
          className="-mb-px flex min-w-0 items-center gap-3 rounded-t-xl border border-transparent px-2 py-3 text-left text-xs text-muted-foreground outline-offset-[-3px] hover:text-foreground data-[state=active]:border-border data-[state=active]:border-b-background data-[state=active]:bg-background data-[state=active]:text-foreground sm:px-3 sm:text-sm"
        >
          <Icon
            aria-hidden="true"
            className="hidden size-9 shrink-0 rounded-xl bg-primary/10 p-2 text-primary sm:block"
          />
          <span className="min-w-0">
            <span className="block truncate font-semibold">{label}</span>
            <span className="hidden truncate text-xs text-muted-foreground sm:block">
              {description}
            </span>
          </span>
        </Tabs.Trigger>
      ))}
    </Tabs.List>
  );
}

/** Tab panels of the catalog item form, laid out by `catalogItemTabs`. */
export function CatalogItemTabPanels({
  fields,
  values,
  media,
  renderField,
}: {
  fields: FieldSpec[];
  values: Record<string, string>;
  /** Item picture, shown in the section marked `media`. */
  media?: ReactNode;
  renderField: (field: FieldSpec) => ReactNode;
}) {
  const byKey = new Map(fields.filter((field) => !field.hidden).map((field) => [field.key, field]));
  const laidOut = catalogLayoutKeys();
  const others = [...byKey.values()].filter((field) => !laidOut.has(field.key));

  function renderDerived(field: CatalogDerivedField) {
    return (
      <div key={field.id} className={cn('min-w-0', spans[field.span])}>
        <DerivedField field={field} source={values[field.from]} />
      </div>
    );
  }

  function renderSection(section: CatalogSection) {
    const items = (section.fields ?? []).filter(([key]) => byKey.has(key));
    const cards = (section.cards ?? []).filter((card) => card.fields.some((key) => byKey.has(key)));
    const derived = (section.derived ?? []).filter(({ from }) => byKey.has(from));
    if (!items.length && !cards.length) return null;
    return (
      <section key={section.title} className="grid gap-3.5">
        <SectionTitle>{section.title}</SectionTitle>
        <div className={gridClassName}>
          {section.media && media && (
            // The picture sits beside the first two rows only; later rows use the full width.
            <div className="min-w-0 sm:col-span-2 sm:row-span-2">{media}</div>
          )}
          {items.map(([key, span]) => (
            <Fragment key={key}>
              {derived
                .filter((field) => field.before === key)
                .map((field) => renderDerived(field))}
              <div className={cn('min-w-0', spans[span])}>{renderField(byKey.get(key)!)}</div>
            </Fragment>
          ))}
          {derived
            .filter((field) => !field.before || !items.some(([key]) => key === field.before))
            .map((field) => renderDerived(field))}
          {cards.map((card) => (
            <div
              key={card.title}
              role="group"
              aria-labelledby={'catalog-card-' + card.fields[0]}
              className="grid min-w-0 content-start gap-3.5 rounded-2xl border border-border bg-surface-subtle p-4.5 sm:col-span-4"
            >
              <div className="grid gap-0.5">
                <span
                  id={'catalog-card-' + card.fields[0]}
                  className="text-[0.9375rem] font-semibold text-foreground"
                >
                  {card.title}
                </span>
                <span className="text-sm text-muted-foreground">{card.description}</span>
              </div>
              {card.fields.map((key, index) => {
                const field = byKey.get(key);
                return (
                  field && (
                    <div key={key}>
                      {renderField({ ...field, label: index ? 'Data' : 'Valor' })}
                    </div>
                  )
                );
              })}
            </div>
          ))}
        </div>
      </section>
    );
  }

  return catalogItemTabs.map(({ id, sections }, index) => (
    <Tabs.Content
      key={id}
      value={id}
      className="grid content-start gap-6 outline-none [&[hidden]]:hidden"
    >
      {sections.map(renderSection)}
      {index === 0 && others.length > 0 && (
        <section className="grid gap-3.5">
          <SectionTitle>Outros</SectionTitle>
          <div className={gridClassName}>
            {others.map((field) => (
              <div key={field.key} className={cn('min-w-0', field.full ? spans[12] : spans[6])}>
                {renderField(field)}
              </div>
            ))}
          </div>
        </section>
      )}
    </Tabs.Content>
  ));
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <h3 className="m-0 whitespace-nowrap text-[0.8125rem] font-semibold text-foreground">
        {children}
      </h3>
      <div aria-hidden="true" className="h-px flex-1 bg-border" />
    </div>
  );
}
