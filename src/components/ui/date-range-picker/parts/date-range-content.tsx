'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/fields';
import { CalendarMonth } from './calendar-month';
import { formatCivilDate, shiftMonth, validDateRange, isCivilDate } from '../utils/calendar';
import type { DateRangePickerProps } from '../core/date-range-types';
export function DateRangeContent({
  value,
  onValueChange,
  presets = [],
  maxDays = 366,
  onClose,
}: DateRangePickerProps & { onClose: () => void }) {
  const [draft, setDraft] = useState(value);
  const [month, setMonth] = useState(value.startDate.slice(0, 7));
  const [hovered, setHovered] = useState('');
  const [error, setError] = useState('');
  function select(day: string) {
    setError('');
    if (draft.startDate && !draft.endDate) {
      const [startDate, endDate] = [draft.startDate, day].sort();
      setDraft({ startDate, endDate });
    } else setDraft({ startDate: day, endDate: '' });
  }
  function apply() {
    if (!validDateRange(draft.startDate, draft.endDate, maxDays)) {
      setError(`Escolha um intervalo válido de até ${maxDays} dias.`);
      return;
    }
    onValueChange(draft);
    onClose();
  }
  return (
    <div className="w-[min(720px,calc(100vw-24px))]">
      <div className="flex flex-col sm:flex-row">
        {presets.length > 0 && (
          <aside className="flex flex-wrap gap-1 bg-modal-body p-3 sm:w-40 sm:flex-col">
            {presets.map((preset) => (
              <Button
                key={preset.label}
                type="button"
                variant="ghost"
                size="small"
                onClick={() => {
                  setDraft(preset.value);
                  setMonth(preset.value.startDate.slice(0, 7));
                  setError('');
                }}
              >
                {preset.label}
              </Button>
            ))}
          </aside>
        )}
        <div className="min-w-0 flex-1 p-4">
          <div className="mb-4 flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Mês anterior"
              onClick={() => setMonth(shiftMonth(month, -1))}
            >
              <ChevronLeft size={16} />
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {formatCivilDate(draft.startDate)} — {formatCivilDate(draft.endDate)}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Próximo mês"
              onClick={() => setMonth(shiftMonth(month, 1))}
            >
              <ChevronRight size={16} />
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <CalendarMonth
              month={month}
              range={draft}
              onSelect={select}
              hovered={hovered}
              onHover={setHovered}
            />
            <div className="hidden sm:block">
              <CalendarMonth
                month={shiftMonth(month, 1)}
                range={draft}
                onSelect={select}
                hovered={hovered}
                onHover={setHovered}
              />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label="Início">
              {(props) => (
                <Input
                  {...props}
                  type="date"
                  value={draft.startDate}
                  onChange={(event) => {
                    const startDate = event.target.value;
                    setDraft((current) => ({ ...current, startDate }));
                    if (isCivilDate(event.target.value)) setMonth(event.target.value.slice(0, 7));
                  }}
                />
              )}
            </Field>
            <Field label="Fim">
              {(props) => (
                <Input
                  {...props}
                  type="date"
                  value={draft.endDate}
                  onChange={(event) => {
                    const endDate = event.target.value;
                    setDraft((current) => ({ ...current, endDate }));
                  }}
                />
              )}
            </Field>
          </div>
          {error && (
            <p role="alert" className="mt-3 text-xs text-danger">
              {error}
            </p>
          )}
        </div>
      </div>
      <footer className="flex justify-end gap-2 border-t border-border/50 p-4">
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="button" onClick={apply}>
          Aplicar período
        </Button>
      </footer>
    </div>
  );
}
