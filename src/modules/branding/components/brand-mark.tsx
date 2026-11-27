import Image from 'next/image';
import { type Branding } from '@/api';
import { safeLogo } from '../utils/safe-logo';

export function BrandMark({
  branding,
  compact = false,
}: {
  branding: Branding;
  compact?: boolean;
}) {
  const url = safeLogo(branding.logoUrl);
  return (
    <div className="brand-lockup flex min-w-0 items-center gap-2.5 [&_strong]:block [&_strong]:text-base [&_strong]:font-semibold [&_small]:block [&_small]:text-[11px] [&_small]:text-sidebar-muted">
      <span className="brand-mark grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-sidebar [&_img]:size-full [&_img]:object-contain">
        <Image src={url ?? '/brand/icon.webp'} alt="" unoptimized width={40} height={40} />
      </span>
      {!compact && (
        <span>
          <strong>{branding.name}</strong>
          <small>Workspace financeiro</small>
        </span>
      )}
    </div>
  );
}
