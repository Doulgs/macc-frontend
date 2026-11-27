import { Shapes } from 'lucide-react';
import { iconOptions } from '../core/icon-options';
export function IconPreview({
  name,
  size = 18,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const Icon = iconOptions.find((option) => option.value === name)?.Icon ?? Shapes;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
