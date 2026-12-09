import Image from 'next/image';
import hourTechIcon from '../../../../public/brand/icon.webp';
import { type Branding } from '@/api';
import { safeLogo } from '../utils/safe-logo';

export function BrandMark({
  branding,
  compact = false,
  showSubtitle = true,
}: {
  branding: Branding;
  compact?: boolean;
  showSubtitle?: boolean;
}) {
  const url = safeLogo(branding.logoUrl);
  return (
    <div className="brand-lockup flex min-w-0 items-center gap-2.5 [&_strong]:block [&_strong]:text-base [&_strong]:font-semibold [&_small]:block [&_small]:text-[11px] [&_small]:text-sidebar-muted">
      <span className="brand-mark grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-sidebar [&_img]:size-full [&_img]:object-contain">
        <Image
          src={!url || url === '/brand/icon.webp' ? hourTechIcon : url}
          alt=""
          unoptimized
          width={40}
          height={40}
        />
      </span>
      {!compact && (
        <span className="min-w-0">
          <strong className="truncate">{branding.name}</strong>
          {showSubtitle && <small>Workspace financeiro</small>}
        </span>
      )}
    </div>
  );
}
