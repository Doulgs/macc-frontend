import type { ChartDataProps } from '../core/chart-data-types';
import { ChartDataRoot } from '../core/chart-data-root';
import { ChartDataTrigger } from '../parts/chart-data-trigger';
import { ChartDataTable } from '../parts/chart-data-table';
export function ChartData(props: ChartDataProps) {
  return (
    <ChartDataRoot>
      <ChartDataTrigger>Ver dados do gráfico</ChartDataTrigger>
      <ChartDataTable {...props} />
    </ChartDataRoot>
  );
}
