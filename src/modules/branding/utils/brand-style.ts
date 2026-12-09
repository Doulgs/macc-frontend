import { type Branding } from '@/api';

export function brandStyle(branding: Branding): React.CSSProperties {
  const color = branding.primaryColor;
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return {};
  const isHourTech = branding.slug === 'almach' || (!branding.slug && branding.name === 'HourTech');
  // The original seed still reports the former brand color on existing databases.
  if (isHourTech && ['#1283e2', '#00e5b0'].includes(color.toLowerCase())) return {};
  const rgb = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16) / 255);
  const luminance = rgb
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, index) => sum + v * [0.2126, 0.7152, 0.0722][index], 0);
  const foreground = 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#fff' : '#000';
  return {
    '--primary': color,
    '--primary-foreground': foreground,
    '--primary-hover': `color-mix(in srgb, ${color}, ${foreground === '#fff' ? '#000' : '#fff'} 12%)`,
    '--chart-1': color,
  } as React.CSSProperties;
}
