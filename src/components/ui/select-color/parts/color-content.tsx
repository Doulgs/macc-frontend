'use client';
import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/fields';
import { normalizeHex, hexToRgb, rgbToHex, rgbToHsv, hsvToRgb } from '../utils/color';
import type { SelectColorProps } from '../core/color-types';
export function ColorContent({
  value,
  onValueChange,
  onClose,
  allowClear,
  live = false,
}: SelectColorProps & { onClose: () => void }) {
  const [hsv, setHsv] = useState<[number, number, number]>(() =>
    rgbToHsv(...hexToRgb(value)),
  );
  const [hue, sat, val] = hsv;
  const rgb = hsvToRgb(hue, sat, val);
  const draft = rgbToHex(...rgb);
  const [hex, setHex] = useState(draft);
  const [copied, setCopied] = useState('');
  const [error, setError] = useState('');
  const normalizedHex = normalizeHex(hex);

  function updateHex(next: string) {
    setHex(next);
    setError('');
    setCopied('');
  }

  function change(h: number, s: number, v: number) {
    const next = rgbToHex(...hsvToRgb(h, s, v));
    setHsv([h, s, v]);
    updateHex(next);
    if (live) onValueChange(next);
  }

  function clear() {
    onValueChange('');
    if (live) {
      const defaultRgb = hexToRgb('');
      setHsv(rgbToHsv(...defaultRgb));
      updateHex(rgbToHex(...defaultRgb));
    } else {
      onClose();
    }
  }

  async function copy(format: string, output: string) {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(format);
      toast.success(format + ' copiado.');
    } catch {
      toast.error('Não foi possível copiar a cor.');
    }
  }

  function apply() {
    if (!normalizedHex) {
      setError('Informe uma cor HEX com seis dígitos.');
      return;
    }
    onValueChange(normalizedHex);
    onClose();
  }
  return (
    <div className="w-[min(380px,calc(100vw-24px))]">
      <header className="flex items-center justify-between border-b border-border/50 px-4 py-3">
        <h3 className="text-sm font-semibold">Seletor de cores</h3>
        {live && allowClear && (
          <Button type="button" variant="link" onClick={clear}>
            Redefinir
          </Button>
        )}
      </header>
      <div className="space-y-4 bg-modal-body p-4">
        <div
          className="relative h-36 touch-none rounded-xl"
          style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hue} 100% 50%))` }}
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            const bounds = event.currentTarget.getBoundingClientRect();
            change(hue, (event.clientX - bounds.left) / bounds.width, 1 - (event.clientY - bounds.top) / bounds.height);
          }}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            const bounds = event.currentTarget.getBoundingClientRect();
            const limit = (number: number) => Math.min(1, Math.max(0, number));
            change(hue, limit((event.clientX - bounds.left) / bounds.width), limit(1 - (event.clientY - bounds.top) / bounds.height));
          }}
        >
          <span className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
            style={{ left: sat * 100 + '%', top: (1 - val) * 100 + '%', backgroundColor: draft }} />
        </div>
        <Field label="Matiz">
          {(props) => (
            <input
              {...props}
              type="range"
              min={0}
              max={359}
              value={Math.floor(hue)}
              aria-valuetext={Math.floor(hue) + ' graus'}
              className="h-3 w-full cursor-pointer appearance-none rounded-full accent-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-neutral-800 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-neutral-800"
              style={{ background: 'linear-gradient(to right, red, yellow, lime, cyan, blue, magenta, red)' }}
              onChange={(event) => change(Number(event.target.value), sat, val)}
            />
          )}
        </Field>
        <Field label="Cor HEX" error={error}>
          {(props) => (
            <div className="relative">
              <Input
                {...props}
                className="pr-12"
                value={hex}
                onChange={(event) => {
                  const next = event.target.value;
                  updateHex(next);
                  const normalized = normalizeHex(next);
                  if (!normalized) return;
                  setHsv(rgbToHsv(...hexToRgb(normalized)));
                  if (live) onValueChange(normalized);
                }}
              />
              <Button
                type="button"
                variant="link"
                size="icon"
                aria-label="Copiar código HEX"
                title="Copiar código HEX"
                className="absolute right-1 top-1/2 -translate-y-1/2"
                disabled={!normalizedHex}
                onClick={() => {
                  if (normalizedHex) void copy('HEX', normalizedHex.toUpperCase());
                }}
              >
                {copied === 'HEX' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              </Button>
            </div>
          )}
        </Field>
        <div className="grid grid-cols-2 gap-2">
          {[
            ['RGBA', `rgba(${rgb.join(', ')}, 1)`],
            ['HEX', draft.toUpperCase()],
          ].map(([format, output]) => (
            <button key={format} type="button" aria-label={'Copiar ' + format + ' ' + output}
              className="min-w-0 rounded-lg border border-border bg-card p-2 text-left text-xs hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => void copy(format, output)}>
              <span className="flex items-center justify-between gap-1 text-muted-foreground">
                {format}
                {copied === format ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
              </span>
              <span className="mt-1 block break-all font-mono">{output}</span>
            </button>
          ))}
        </div>
      </div>
      {!live && (
        <footer className="flex items-center justify-end gap-2 border-t border-border/50 p-4">
          {allowClear && (
            <Button type="button" variant="ghost" onClick={clear}>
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
      )}
    </div>
  );
}
