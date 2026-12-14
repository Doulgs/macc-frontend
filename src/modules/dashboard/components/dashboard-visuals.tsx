'use client';

import { useId } from 'react';

export function MetricSparkline({ values }: { values: number[] }) {
  const id = useId().replaceAll(':', '');
  if (values.length < 2 || !values.some((value) => value !== 0)) return null;
  const max = Math.max(...values, 1);
  const points = values.map(
    (value, index) => `${(index / (values.length - 1)) * 100},${36 - (value / max) * 32}`,
  );
  return (
    <svg
      className="metric-sparkline h-10 w-20 min-w-10 shrink text-chart-income"
      viewBox="0 0 100 40"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M0,40 L${points.join(' L')} L100,40 Z`} fill={`url(#${id})`} />
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
