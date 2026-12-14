'use client';

import { Package } from 'lucide-react';
import { PickerIcon } from '@/components/ui/icon-picker';
import { useScopedQuery } from '@/contexts/workspace';

export function CatalogItemCell({
  id, onOpen, title, description, imageKey, icon,
}: {
  id: string;
  onOpen?: () => void;
  title: string;
  description?: string;
  imageKey?: string;
  icon?: string;
}) {
  const image = useScopedQuery<{ url: string }>(
    '/catalog-items/' + id + '/image',
    { version: imageKey },
    { enabled: Boolean(imageKey) },
  );

  const content = (
    <>
      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-muted-foreground">
        {imageKey && image.data?.url ? (
          // Signed catalog URLs are loaded directly from storage.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.data.url} alt="" className="size-full object-cover" />
        ) : icon ? (
          <PickerIcon value={icon} size={18} />
        ) : (
          <Package aria-hidden="true" size={18} />
        )}
      </span>
      <span className="grid min-w-0 gap-0.5">
        <span className="font-medium text-foreground">{title}</span>
        {description && <span className="text-xs text-muted-foreground">{description}</span>}
      </span>
    </>
  );
  const layout = 'flex min-w-0 items-center gap-3 text-left';
  return onOpen ? (
    <button type="button" onClick={onOpen} className={layout + ' w-full cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-ring'}>
      {content}
    </button>
  ) : <span className={layout}>{content}</span>;
}
