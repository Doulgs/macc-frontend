'use client';

import Image, { type StaticImageData } from 'next/image';
import Link from 'next/link';
import { BrandMark } from '@/modules/branding';
import type { Branding } from '@/api';
import type { PointerEvent, ReactNode } from 'react';
import hourTechLockup from '../../../../public/brand/auth-lockup.webp';
import styles from './auth-landing.module.css';

function moveGlassTint(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;

  const panel = event.currentTarget;
  const bounds = panel.getBoundingClientRect();
  panel.style.setProperty(
    '--auth-glass-x',
    `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
  );
  panel.style.setProperty(
    '--auth-glass-y',
    `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
  );
}

export function AuthLanding({
  brand,
  background,
  dimBackground = false,
  children,
  footer,
}: {
  brand: Branding;
  background: StaticImageData;
  dimBackground?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const isHourTech =
    brand.name === 'HourTech' && (!brand.logoUrl || brand.logoUrl === '/brand/icon.webp');

  return (
    <main className={styles.layout}>
      <Image src={background} className={styles.background} alt="" fill sizes="100vw" preload />
      {dimBackground && <div className={styles.backgroundOverlay} aria-hidden="true" />}
      <div className="grid w-full min-w-0 justify-items-center">
        <section
          className={styles.panel}
          aria-labelledby="auth-title"
          onPointerMove={moveGlassTint}
        >
          <Link href="/login" className={styles.logo} aria-label={brand.name}>
            {isHourTech ? (
              <Image src={hourTechLockup} alt="" preload />
            ) : (
              <BrandMark branding={brand} />
            )}
          </Link>
          {children}
        </section>
        {footer}
      </div>
    </main>
  );
}
