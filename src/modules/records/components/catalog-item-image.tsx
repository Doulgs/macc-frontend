'use client';
import { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { useScopedQuery } from '@/contexts/workspace';
import { cn } from '@/utils';
import { MAX_IMAGE_SIDE, MAX_SOURCE_MB, resizeImage } from '../utils/resize-image';

/** Picture change waiting for the item to be saved: a new data URL, or removal. */
export type PendingImage = { dataUrl: string } | { remove: true };

/** Square picture of a catalog item; changes are kept pending until the form saves. */
export function CatalogItemImage({
  itemId,
  imageKey,
  pending,
  disabled,
  onChange,
}: {
  itemId?: string;
  imageKey?: string;
  pending?: PendingImage;
  disabled?: boolean;
  onChange: (pending: PendingImage | undefined) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const stored = useScopedQuery<{ url: string }>(
    '/catalog-items/' + itemId + '/image',
    { version: imageKey },
    { enabled: !!itemId && !!imageKey },
  );
  const source = pending
    ? 'dataUrl' in pending
      ? pending.dataUrl
      : undefined
    : imageKey
      ? stored.data?.url
      : undefined;
  const hasImage = !!source || (!pending && !!imageKey);

  async function pick(file: File | undefined) {
    if (!file) return;
    setError('');
    try {
      onChange({ dataUrl: await resizeImage(file) });
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível ler a imagem.');
    }
  }

  return (
    <div className="grid w-full content-start gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        Imagem
      </span>
      <div className="group/image relative">
        {hasImage ? (
          <>
            <div className="grid aspect-square w-full place-items-center overflow-hidden rounded-2xl border border-control-border bg-card text-xs text-muted-foreground">
              {source ? (
                // Signed URLs and local previews are not served by the Next image optimizer.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={source} alt="" className="size-full object-cover" />
              ) : 'Carregando…'}
            </div>
            <div className="absolute inset-x-1 bottom-1 grid grid-cols-2 rounded-lg bg-background/95 shadow-input transition-opacity motion-reduce:transition-none [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:opacity-0 group-hover/image:!pointer-events-auto group-hover/image:!opacity-100 group-focus-within/image:!pointer-events-auto group-focus-within/image:!opacity-100">
              <button
                type="button"
                disabled={disabled}
                onClick={() => inputRef.current?.click()}
                className="min-h-8 rounded-l-lg px-1 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
              >
                Editar
              </button>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(itemId && imageKey ? { remove: true } : undefined)}
                className="min-h-8 rounded-r-lg px-1 text-xs font-medium text-danger hover:bg-danger-surface focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
              >
                Remover
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            aria-label="Escolher imagem do item"
            aria-describedby={cn('catalog-item-image-hint', error && 'catalog-item-image-error')}
            className={cn(
              'flex aspect-square w-full items-center justify-center rounded-2xl border border-dashed border-control-border bg-card text-muted-foreground hover:border-ring hover:text-foreground disabled:opacity-60',
              error && 'border-danger',
            )}
          >
            <span className="grid justify-items-center gap-1.5 text-xs font-medium">
              <ImagePlus aria-hidden="true" size={24} />
              Adicionar
              <span
                id="catalog-item-image-hint"
                className="grid justify-items-center px-2 text-center text-[0.6875rem] leading-4 font-normal text-muted-foreground/80"
              >
                <span>JPG, PNG ou WebP</span>
                <span>
                  {MAX_IMAGE_SIDE}×{MAX_IMAGE_SIDE} px · até {MAX_SOURCE_MB} MB
                </span>
              </span>
            </span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        tabIndex={-1}
        onChange={(event) => {
          void pick(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      {(error || stored.isError) && (
        <p id="catalog-item-image-error" role="alert" className="text-xs text-danger">
          {error || 'Falha ao carregar a imagem.'}
        </p>
      )}
    </div>
  );
}
