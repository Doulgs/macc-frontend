'use client';
import { Field } from '@/components/ui/fields';
import { Select } from '@/components/ui/select';
import { normalizePage, type ApiPage, type ApiRow } from '@/api';
import { useScopedQuery, useWorkspace } from '@/contexts/workspace';

export function CashAccounts({
  chosen,
  onChange,
}: {
  chosen: string;
  onChange: (value: string) => void;
}) {
  const { can } = useWorkspace();
  const accounts = useScopedQuery<ApiPage<ApiRow> | ApiRow[]>(
    '/financial-accounts',
    { page: 0, size: 100 },
    { enabled: can('financial.read') },
  );
  if (!can('financial.read')) return null;
  return (
    <Field label="Conta financeira">
      {(props) => (
        <Select
          {...props}
          className="input min-h-10 w-full min-w-0 rounded-[10px] border border-control-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger disabled:opacity-60"
          value={chosen}
          onValueChange={onChange}
        >
          <option value="">Todas as contas</option>
          {(accounts.data ? normalizePage(accounts.data).items : []).map((item) => (
            <option value={item.id} key={item.id}>
              {String(item.name)}
            </option>
          ))}
        </Select>
      )}
    </Field>
  );
}
