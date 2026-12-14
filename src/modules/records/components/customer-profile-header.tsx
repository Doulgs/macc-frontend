import type { ApiRow } from '@/api';
import { cn, dateLabel } from '@/utils';
import { BriefcaseBusiness, Mail, Phone } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { toast } from 'sonner';
import { labels } from '../constants/resource-definitions.constants';
import { rowName } from '../utils/row-name';

export function CustomerProfileHeader({
  row,
  timezone,
  actions,
}: {
  row: ApiRow;
  timezone: string;
  actions: ReactNode;
}) {
  const name = rowName(row);
  const words = name.trim().split(/\s+/);
  const initials = (
    words[0].charAt(0) + (words.length > 1 ? words.at(-1)?.charAt(0) : '')
  ).toLocaleUpperCase('pt-BR');
  const status = typeof row.status === 'string' ? row.status : undefined;
  const active = status === 'ACTIVE';
  const segment = typeof row.segment === 'string' ? row.segment : undefined;
  const created = dateLabel(row.createdAt, timezone);

  const contacts = [
    { label: 'Telefone', value: row.phone, Icon: Phone },
    { label: 'E-mail', value: row.email, Icon: Mail },
  ].flatMap((contact) =>
    typeof contact.value === 'string' && contact.value.trim()
      ? [{ ...contact, value: contact.value.trim() }]
      : [],
  );

  async function copyContact(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(label + ' copiado.');
    } catch {
      toast.error(
        'Não foi possível copiar ' + (label === 'Telefone' ? 'o telefone.' : 'o e-mail.'),
      );
    }
  }

  return (
    <header className="mb-5 flex shrink-0 flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:px-5">
      <div className="flex min-w-0 items-center gap-4">
        <div
          aria-hidden="true"
          className="relative grid size-14 shrink-0 place-items-center rounded-xl bg-primary/12 text-sm font-semibold text-primary"
        >
          {initials}
          {active && (
            <span className="absolute -right-0.5 -bottom-0.5 size-4 rounded-full border-[3px] border-card bg-success" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-xl leading-tight font-semibold break-words tracking-tight">
              {name}
            </h1>
            {status && (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 text-sm',
                  active ? 'text-success' : 'text-muted-foreground',
                )}
              >
                <span className="size-2 rounded-full bg-current" aria-hidden="true" />
                {labels[status] ?? status}
              </span>
            )}
          </div>
          {(segment || created !== '—' || contacts.length > 0) && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
              {segment && (
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  <BriefcaseBusiness size={14} aria-hidden="true" />
                  {segment}
                </span>
              )}
              {segment && contacts.length > 0 && <span aria-hidden="true">·</span>}
              {/* {created !== '—' && <span>Desde {created}</span>} */}
              {contacts.map(({ label, value, Icon }, index) => (
                <Fragment key={label}>
                  {index > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    className="inline-flex min-w-0 max-w-full items-center gap-1.5 rounded text-left text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    aria-label={'Copiar ' + label.toLocaleLowerCase('pt-BR') + ' ' + value}
                    title={'Copiar ' + label.toLocaleLowerCase('pt-BR')}
                    onClick={() => void copyContact(label, value)}
                  >
                    <Icon size={14} className="shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="min-w-0 break-all">{value}</span>
                  </button>
                </Fragment>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">{actions}</div>
    </header>
  );
}
