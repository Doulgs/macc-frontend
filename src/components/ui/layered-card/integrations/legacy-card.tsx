import type { LayeredCardProps } from '../core/card-types';
import { CardRoot } from '../core/card-root';
import { CardHeader } from '../parts/card-header';
import { CardBody } from '../parts/card-body';
export function LayeredCard({
  title,
  icon,
  actions,
  description,
  children,
  ...props
}: LayeredCardProps) {
  return (
    <CardRoot {...props}>
      <CardHeader title={title} icon={icon} actions={actions} />
      <CardBody description={description}>{children}</CardBody>
    </CardRoot>
  );
}
export function MetricCard(props: Omit<LayeredCardProps, 'variant'>) {
  return <LayeredCard {...props} variant="metric" />;
}
export function ChartCard(props: Omit<LayeredCardProps, 'variant'>) {
  return <LayeredCard {...props} variant="chart" />;
}
