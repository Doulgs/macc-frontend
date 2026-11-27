'use client';
import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/fields';
import { normalizeHex, hexToRgb, rgbToHex, rgbToHsv, hsvToRgb } from '../utils/color';
import type { SelectColorProps } from '../core/color-types';
export function ColorContent({
  value,
  onValueChange,
  onClose,
  allowClear,
}: SelectColorProps & { onClose: () => void }) {
  const [hsv, setHsv] = useState<[number, number, number]>(() =>
    rgbToHsv(...hexToRgb(normalizeHex(value) || '#1283e2')),
  );
  const [hue, sat, val] = hsv;
  const draft = rgbToHex(...hsvToRgb(hue, sat, val));
  const [hex, setHex] = useState(draft);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  function change(h: number, s: number, v: number) {
    const next = rgbToHex(...hsvToRgb(h, s, v));
    setHsv([h, s, v]);
    setHex(next);
    setError('');
  }
  function apply() {
    const normalized = normalizeHex(hex);
    if (!normalized) {
      setError('Informe uma cor HEX com seis dígitos.');
      return;
    }
    onValueChange(normalized);
    onClose();
  }
  return (
    <div className="w-[min(380px,calc(100vw-24px))]">
      <header className="flex items-center justify-between border-b border-border/50 px-4 py-3">
        <h3 className="text-sm font-semibold">Seletor de cores</h3>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Copiar cor"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(draft);
              setCopied(true);
            } catch {
              setError('Não foi possível copiar a cor.');
            }
          }}
        >
          {copied ? <Check size={16} /> : <Copy size={16} />}
        </Button>
      </header>
      <div className="space-y-4 bg-modal-body p-4">
        <div
          className="h-24 rounded-xl bg-[var(--selected-color)]"
          style={{ '--selected-color': draft } as React.CSSProperties}
          aria-label={'Prévia ' + draft}
        />
        <Field label="Cor HEX" error={error}>
          {(props) => (
            <Input
              {...props}
              value={hex}
              onChange={(event) => {
                setHex(event.target.value);
                const normalized = normalizeHex(event.target.value);
                if (normalized) setHsv(rgbToHsv(...hexToRgb(normalized)));
              }}
            />
          )}
        </Field>
        <Field label="Cor">
          {(props) => (
            <input
              {...props}
              type="color"
              value={draft}
              onChange={(event) => {
                setHsv(rgbToHsv(...hexToRgb(event.target.value)));
                setHex(event.target.value);
              }}
              className="h-11 w-full cursor-pointer rounded-xl bg-card"
            />
          )}
        </Field>
        {[
          {
            label: 'Matiz',
            max: 360,
            value: hue,
            change: (value: number) => change(value, sat, val),
          },
          {
            label: 'Saturação',
            max: 100,
            value: sat * 100,
            change: (value: number) => change(hue, value / 100, val),
          },
          {
            label: 'Brilho',
            max: 100,
            value: val * 100,
            change: (value: number) => change(hue, sat, value / 100),
          },
        ].map((control) => (
          <Field key={control.label} label={control.label}>
            {(props) => (
              <input
                {...props}
                className="w-full accent-primary"
                type="range"
                min={0}
                max={control.max}
                value={control.value}
                onChange={(event) => control.change(Number(event.target.value))}
              />
            )}
          </Field>
        ))}
        <p className="text-xs text-muted-foreground">
          RGB {hexToRgb(draft).join(', ')} · HSV {Math.round(hue)}°, {Math.round(sat * 100)}%,{' '}
          {Math.round(val * 100)}%
        </p>
      </div>
      <footer className="flex items-center justify-end gap-2 border-t border-border/50 p-4">
        {allowClear && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              onValueChange('');
              onClose();
            }}
          >
            Limpar
          </Button>
        )}
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="button" onClick={apply}>
          Confirmar
        </Button>
      </footer>
    </div>
  );
}
